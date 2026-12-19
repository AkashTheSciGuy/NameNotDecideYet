from app.services.rule_engine import analyze_job_description


def test_registration_fee_detection():
    result = analyze_job_description(
        "Pay a registration fee to join our internship."
    )

    assert result["risk_score"] == 30
    assert result["verdict"] == "inconclusive"
    assert len(result["reasons"]) > 0


def test_certificate_fee_detection():
    result = analyze_job_description(
        "Pay a certificate fee after training."
    )

    assert result["risk_score"] == 20


def test_multiple_fee_warnings():
    result = analyze_job_description(
        "Pay a registration fee and certificate fee."
    )

    assert result["risk_score"] == 50


def test_no_fee_warning():
    result = analyze_job_description(
        "We are hiring a Python developer."
    )

    assert result["risk_score"] == 0
    assert result["verdict"] == "inconclusive"
