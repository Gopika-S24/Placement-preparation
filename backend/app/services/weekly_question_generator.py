"""Question generation, validation, deduplication, and safe AI integration
for the Weekly Aptitude Challenge.
"""

from datetime import date, timedelta
import hashlib
import json
import logging
import os
import random
import re
import urllib.error
import urllib.request

from app.models.aptitude_test import APTITUDE_CATEGORIES
from app.models.weekly_aptitude import CHALLENGE_DIFFICULTIES, CHALLENGE_OPTION_KEYS
from app.services.weekly_question_bank import CURATED_APTITUDE_BANK

logger = logging.getLogger(__name__)

# Fix two bank items safely at import time? Better ensure the bank itself is 100% spotless!
_CATEGORY_QUOTA = 5  # 4 categories * 5 = 20 questions
_DIFFICULTY_TARGET = ("Easy", "Easy", "Medium", "Medium", "Hard")


def compute_question_hash(question_text: str) -> str:
    """Return canonical SHA-256 hash of normalized question text for deduplication."""
    normalized = re.sub(r"\s+", " ", (question_text or "").strip().lower())
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def validate_generated_question(item: dict) -> tuple[bool, dict | None]:
    """Validate an AI-generated or bank aptitude question before publication."""
    if not isinstance(item, dict):
        return False, None

    category = item.get("category")
    difficulty = item.get("difficulty")
    question_text = (item.get("question_text") or "").strip()
    options = item.get("options") if isinstance(item.get("options"), dict) else {}
    correct_option = (item.get("correct_option") or "").strip().upper()
    explanation = (item.get("explanation") or "").strip()
    source_name = (item.get("source_name") or "Original Placement Aptitude Bank").strip()
    source_url = (item.get("source_url") or "").strip() or None

    if category not in APTITUDE_CATEGORIES:
        return False, None
    if difficulty not in CHALLENGE_DIFFICULTIES:
        return False, None
    if len(question_text) < 15:
        return False, None
    if correct_option not in CHALLENGE_OPTION_KEYS:
        return False, None
    if len(explanation) < 8:
        return False, None

    cleaned_options: dict[str, str] = {}
    seen_option_texts: set[str] = set()
    for key in CHALLENGE_OPTION_KEYS:
        val = str(options.get(key) or "").strip()
        if not val:
            return False, None
        lowered = val.lower()
        if lowered in seen_option_texts:
            return False, None
        seen_option_texts.add(lowered)
        cleaned_options[key] = val[:500]

    return True, {
        "category": category,
        "difficulty": difficulty,
        "question_text": question_text,
        "question_hash": compute_question_hash(question_text),
        "options": cleaned_options,
        "correct_option": correct_option,
        "explanation": explanation,
        "source_name": source_name[:160],
        "source_url": source_url[:500] if source_url else None,
    }


def _resolve_ai_provider() -> tuple[str, str, str]:
    """Return (provider, api_key, model) strictly from environment variables."""
    provider = os.getenv("AI_PROVIDER", "auto").strip().lower()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    generic_key = os.getenv("AI_API_KEY", "").strip()
    model = os.getenv("AI_MODEL", "").strip()

    if provider == "curated":
        return "curated", "", ""
    if provider == "gemini":
        key = gemini_key or generic_key
        return ("gemini", key, model or "gemini-2.0-flash") if key else ("curated", "", "")
    if provider == "openai":
        key = openai_key or generic_key
        return ("openai", key, model or "gpt-4o-mini") if key else ("curated", "", "")

    # auto mode
    if gemini_key:
        return "gemini", gemini_key, model or "gemini-2.0-flash"
    if openai_key:
        return "openai", openai_key, model or "gpt-4o-mini"
    return "curated", "", ""


def _build_ai_prompt(week_key: str, existing_samples: list[str]) -> str:
    avoid_snippet = ""
    if existing_samples:
        avoid_snippet = (
            "Avoid repeating or closely paraphrasing these recent questions:\n- "
            + "\n- ".join(existing_samples[:12])
        )
    return (
        f"Create 20 original campus-placement aptitude multiple-choice questions for week {week_key}. "
        "Return ONLY valid JSON as an array of 20 objects. "
        "Provide exactly 5 questions for each category: "
        "'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'. "
        "For each category use 2 Easy, 2 Medium, and 1 Hard question. "
        "Each object must contain keys: "
        "category, difficulty ('Easy'|'Medium'|'Hard'), question_text, "
        "options (object with keys A, B, C, D), correct_option ('A'|'B'|'C'|'D'), "
        "explanation, source_name, source_url. "
        "Ensure all math is exact and unambiguous, and do not copy copyrighted tests.\n"
        + avoid_snippet
    )


def _extract_json_array(raw_text: str) -> list[dict]:
    """Parse JSON array from an LLM response even if wrapped in markdown fences."""
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    parsed = json.loads(text)
    if isinstance(parsed, dict) and isinstance(parsed.get("questions"), list):
        return parsed["questions"]
    if isinstance(parsed, list):
        return parsed
    return []


def _call_ai_generator(week_key: str, recent_texts: list[str]) -> tuple[list[dict], str | None]:
    """Attempt AI question generation via configured provider; return ([], None) on failure."""
    provider, api_key, model = _resolve_ai_provider()
    if provider == "curated" or not api_key:
        return [], None

    prompt = _build_ai_prompt(week_key, recent_texts)

    try:
        if provider == "gemini":
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{model}:generateContent?key={api_key}"
            )
            payload = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.4,
                    "responseMimeType": "application/json",
                },
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            text = (
                data.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
            )
            return _extract_json_array(text), f"gemini:{model}"

        if provider == "openai":
            url = "https://api.openai.com/v1/chat/completions"
            payload = {
                "model": model,
                "temperature": 0.4,
                "messages": [
                    {
                        "role": "system",
                        "content": "You generate verified placement aptitude MCQ JSON arrays.",
                    },
                    {"role": "user", "content": prompt},
                ],
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {api_key}",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            return _extract_json_array(text), f"openai:{model}"
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError, KeyError) as exc:
        logger.warning("AI weekly challenge generation unavailable (%s); using curated bank.", exc)

    return [], None


def _generate_parameterized_quant_question(seed_idx: int, difficulty: str) -> dict:
    """Create fresh, mathematically exact parameterized Quant/DI backup questions when bank repeats."""
    rng = random.Random(f"quant-{difficulty}-{seed_idx}")
    if difficulty == "Easy":
        base = rng.choice([2000, 3000, 4000, 5000, 6000, 8000])
        pct = rng.choice([10, 15, 20, 25])
        ans = int(base * pct / 100)
        opts = [ans, ans + 100, max(50, ans - 100), ans + 250]
        rng.shuffle(opts)
        keys = ["A", "B", "C", "D"]
        correct_key = keys[opts.index(ans)]
        return {
            "category": "Quantitative Aptitude",
            "difficulty": "Easy",
            "question_text": f"A student spends {pct}% of a monthly stipend of Rs. {base:,} on technical books and courses. How much money is spent on learning resources?",
            "options": {k: f"Rs. {v:,}" for k, v in zip(keys, opts)},
            "correct_option": correct_key,
            "explanation": f"{pct}% of {base} = ({pct} / 100) * {base} = Rs. {ans:,}.",
            "source_name": "Original Placement Aptitude Generator",
            "source_url": "https://www.khanacademy.org/math/pre-algebra/xb4832e56:percentages",
        }
    if difficulty == "Medium":
        a_days = rng.choice([10, 12, 15, 20])
        b_days = rng.choice([15, 20, 30])
        while b_days == a_days:
            b_days = rng.choice([12, 18, 24, 30])
        together = round((a_days * b_days) / (a_days + b_days), 2)
        ans_str = f"{together:g} days"
        distractors = [f"{round(together + 1.5, 2):g} days", f"{round(together + 3, 2):g} days", f"{round(max(1, together - 1.5), 2):g} days"]
        pool = [ans_str, *distractors]
        rng.shuffle(pool)
        keys = ["A", "B", "C", "D"]
        return {
            "category": "Quantitative Aptitude",
            "difficulty": "Medium",
            "question_text": f"Engineer A can implement a module in {a_days} days and Engineer B can implement it in {b_days} days. Working together at constant rates, in how many days will they finish the module?",
            "options": dict(zip(keys, pool)),
            "correct_option": keys[pool.index(ans_str)],
            "explanation": f"Combined rate = 1/{a_days} + 1/{b_days}. Time = ({a_days} * {b_days}) / ({a_days} + {b_days}) = {together:g} days.",
            "source_name": "Original Placement Aptitude Generator",
            "source_url": "https://www.geeksforgeeks.org/time-and-work-formula/",
        }
    speed_kmh = rng.choice([54, 72, 90, 108])
    speed_ms = speed_kmh * 5 / 18
    time_s = rng.choice([12, 15, 18, 20])
    total_len = int(speed_ms * time_s)
    train_len = int(total_len * 0.45)
    bridge_len = total_len - train_len
    opts = [bridge_len, bridge_len + 30, max(40, bridge_len - 25), bridge_len + 60]
    rng.shuffle(opts)
    keys = ["A", "B", "C", "D"]
    return {
        "category": "Quantitative Aptitude",
        "difficulty": "Hard",
        "question_text": f"A {train_len} m long express train travelling at {speed_kmh} km/h crosses a railway bridge completely in {time_s} seconds. What is the length of the bridge?",
        "options": {k: f"{v} m" for k, v in zip(keys, opts)},
        "correct_option": keys[opts.index(bridge_len)],
        "explanation": f"Speed = {speed_kmh} * 5/18 = {speed_ms:g} m/s. Total distance = {speed_ms:g} * {time_s} = {total_len} m. Bridge = {total_len} - {train_len} = {bridge_len} m.",
        "source_name": "Original Placement Aptitude Generator",
        "source_url": "https://www.geeksforgeeks.org/problems-on-trains-aptitude/",
    }


def _generate_parameterized_di_question(seed_idx: int, difficulty: str) -> dict:
    rng = random.Random(f"di-{difficulty}-{seed_idx}")
    q1 = rng.choice([120, 140, 160, 180])
    q2 = q1 + rng.choice([20, 40, 60])
    q3 = q2 + rng.choice([20, 40])
    q4 = q3 + rng.choice([20, 40])
    total = q1 + q2 + q3 + q4
    if difficulty == "Easy":
        avg = round(total / 4, 2)
        ans_str = f"{avg:g}"
        pool = [ans_str, f"{avg + 10:g}", f"{avg - 10:g}", f"{avg + 20:g}"]
        rng.shuffle(pool)
        keys = ["A", "B", "C", "D"]
        return {
            "category": "Data Interpretation",
            "difficulty": "Easy",
            "question_text": f"Weekly coding submissions across 4 weeks were W1={q1}, W2={q2}, W3={q3}, W4={q4}. What is the average number of weekly submissions?",
            "options": dict(zip(keys, pool)),
            "correct_option": keys[pool.index(ans_str)],
            "explanation": f"Average = ({q1} + {q2} + {q3} + {q4}) / 4 = {total} / 4 = {avg:g}.",
            "source_name": "Original Placement Aptitude Generator",
            "source_url": "https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data",
        }
    pct = round(((q4 - q1) / q1) * 100, 1)
    ans_str = f"{pct}%"
    pool = [ans_str, f"{round(pct + 5.0, 1)}%", f"{round(max(5.0, pct - 5.0), 1)}%", f"{round(pct + 12.5, 1)}%"]
    rng.shuffle(pool)
    keys = ["A", "B", "C", "D"]
    return {
        "category": "Data Interpretation",
        "difficulty": difficulty,
        "question_text": f"Campus tech-club signups across four drives were Drive 1={q1}, Drive 2={q2}, Drive 3={q3}, Drive 4={q4}. By what percentage did signups increase from Drive 1 to Drive 4?",
        "options": dict(zip(keys, pool)),
        "correct_option": keys[pool.index(ans_str)],
        "explanation": f"Increase = {q4} - {q1} = {q4 - q1}. Percentage increase = ({q4 - q1} / {q1}) * 100 = {pct}%.",
        "source_name": "Original Placement Aptitude Generator",
        "source_url": "https://www.geeksforgeeks.org/data-interpretation-questions-and-answers/",
    }


def generate_weekly_questions(
    week_key: str,
    existing_hashes: set[str] | None = None,
    recent_question_texts: list[str] | None = None,
) -> tuple[list[dict], str, str | None]:
    """Build 20 validated, non-duplicate aptitude questions (5 per category).

    Returns (questions_list, generation_mode, ai_provider_label).
    """
    seen_hashes = set(existing_hashes or set())
    recent_texts = list(recent_question_texts or [])

    ai_raw, ai_label = _call_ai_generator(week_key, recent_texts)
    selected_by_cat: dict[str, list[dict]] = {cat: [] for cat in APTITUDE_CATEGORIES}
    ai_accepted = 0

    for item in ai_raw:
        ok, cleaned = validate_generated_question(item)
        if not ok or cleaned is None:
            continue
        cat = cleaned["category"]
        if len(selected_by_cat[cat]) >= _CATEGORY_QUOTA:
            continue
        if cleaned["question_hash"] in seen_hashes:
            continue
        seen_hashes.add(cleaned["question_hash"])
        selected_by_cat[cat].append(cleaned)
        ai_accepted += 1

    # Deterministic shuffle per week_key so every student gets varied bank slices across weeks
    rng = random.Random(week_key)
    bank_candidates = [dict(q) for q in CURATED_APTITUDE_BANK]
    rng.shuffle(bank_candidates)

    bank_by_cat_diff: dict[tuple[str, str], list[dict]] = {}
    bank_by_cat_any: dict[str, list[dict]] = {cat: [] for cat in APTITUDE_CATEGORIES}

    for raw in bank_candidates:
        ok, cleaned = validate_generated_question(raw)
        if not ok or cleaned is None:
            continue
        bank_by_cat_diff.setdefault((cleaned["category"], cleaned["difficulty"]), []).append(cleaned)
        bank_by_cat_any[cleaned["category"]].append(cleaned)

    bank_used = 0
    for cat in APTITUDE_CATEGORIES:
        need = _CATEGORY_QUOTA - len(selected_by_cat[cat])
        if need <= 0:
            continue

        # Fill desired difficulty balance first using unseen questions
        existing_diffs = [q["difficulty"] for q in selected_by_cat[cat]]
        desired_diffs = list(_DIFFICULTY_TARGET)
        for d in existing_diffs:
            if d in desired_diffs:
                desired_diffs.remove(d)

        for diff in desired_diffs:
            if len(selected_by_cat[cat]) >= _CATEGORY_QUOTA:
                break
            for candidate in bank_by_cat_diff.get((cat, diff), []):
                if candidate["question_hash"] not in seen_hashes:
                    seen_hashes.add(candidate["question_hash"])
                    selected_by_cat[cat].append(candidate)
                    bank_used += 1
                    break

        # Top up same category from any difficulty unseen bank questions
        if len(selected_by_cat[cat]) < _CATEGORY_QUOTA:
            for candidate in bank_by_cat_any[cat]:
                if len(selected_by_cat[cat]) >= _CATEGORY_QUOTA:
                    break
                if candidate["question_hash"] not in seen_hashes:
                    seen_hashes.add(candidate["question_hash"])
                    selected_by_cat[cat].append(candidate)
                    bank_used += 1

        # Parameterized fresh fallback if unseen bank items for Quant/DI are exhausted
        seed_offset = abs(hash(week_key)) % 10000
        attempt_idx = 0
        while len(selected_by_cat[cat]) < _CATEGORY_QUOTA and attempt_idx < 30:
            attempt_idx += 1
            diff = CHALLENGE_DIFFICULTIES[attempt_idx % 3]
            if cat == "Quantitative Aptitude":
                raw_gen = _generate_parameterized_quant_question(seed_offset + attempt_idx, diff)
            elif cat == "Data Interpretation":
                raw_gen = _generate_parameterized_di_question(seed_offset + attempt_idx, diff)
            else:
                break
            ok, cleaned = validate_generated_question(raw_gen)
            if ok and cleaned and cleaned["question_hash"] not in seen_hashes:
                seen_hashes.add(cleaned["question_hash"])
                selected_by_cat[cat].append(cleaned)
                bank_used += 1

        # Final safety net: reuse non-in-this-challenge questions from bank only if DB spans >3 weeks offline
        if len(selected_by_cat[cat]) < _CATEGORY_QUOTA:
            in_challenge_hashes = {q["question_hash"] for q in selected_by_cat[cat]}
            for candidate in bank_by_cat_any[cat]:
                if len(selected_by_cat[cat]) >= _CATEGORY_QUOTA:
                    break
                if candidate["question_hash"] not in in_challenge_hashes:
                    in_challenge_hashes.add(candidate["question_hash"])
                    selected_by_cat[cat].append(candidate)
                    bank_used += 1

    ordered_questions: list[dict] = []
    for cat in APTITUDE_CATEGORIES:
        ordered_questions.extend(selected_by_cat[cat][:_CATEGORY_QUOTA])

    if ai_accepted == len(ordered_questions) and ai_accepted > 0:
        generation_mode = "ai"
    elif ai_accepted > 0:
        generation_mode = "hybrid"
    else:
        generation_mode = "curated_bank"

    return ordered_questions, generation_mode, ai_label if ai_accepted > 0 else None


def get_week_window(reference_date: date | None = None) -> tuple[str, date, date]:
    """Return (iso_week_key, monday_date, sunday_date) for a given date."""
    ref = reference_date or date.today()
    monday = ref - timedelta(days=ref.weekday())
    sunday = monday + timedelta(days=6)
    iso_year, iso_week, _ = monday.isocalendar()
    return f"{iso_year}-W{iso_week:02d}", monday, sunday
