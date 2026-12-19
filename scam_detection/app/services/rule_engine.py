
def analyze_job_description(description: str):

    text = description.lower()

    risk_score = 0
    reasons = []
    evidence = []

    scam_patterns = {
        "registration fee": 30,
        "pay registration": 30,
        "training fee": 25,
        "certificate fee": 20,
        "pay for certificate": 25,
        "security deposit": 30,
        "refundable deposit": 25,
    }

    for phrase, score in scam_patterns.items():

        if phrase in text:
            risk_score += score

            reasons.append(
                f"Potential fee-related warning: {phrase}"
            )

            evidence.append(
                f"Matched phrase in job description: '{phrase}'"
            )

    risk_score = min(risk_score, 100)

    if risk_score >= 60:
        verdict = "suspicious"
    else:
        verdict = "inconclusive"

    return {
        "verdict": verdict,
        "risk_score": risk_score,
        "reasons": reasons,
        "evidence": evidence,
        "recommendation": (
            "Verify the employer and payment requirements "
            "through independent official sources."
        )
    }
