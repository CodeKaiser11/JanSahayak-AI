from .config import LAST_VERIFIED_DATE, OFFICIAL_PORTAL_URL

COMMON_VERIFICATION_STATUS = "Needs verification"

COMMON_INFO_EN = (
    "General guidance only — verify current eligibility, fees, documents, and "
    "timelines on the official MP e-District portal before applying."
)
COMMON_INFO_HI = (
    "यह केवल सामान्य मार्गदर्शन है — आवेदन से पहले आधिकारिक MP e-District पोर्टल पर "
    "वर्तमान पात्रता, शुल्क, दस्तावेज़ और समय-सीमा अवश्य जाँचें।"
)

FEES_TIMELINE_EN = (
    "Fees and processing timelines are not hardcoded here because they must be "
    "verified directly on the official MP e-District portal before applying."
)
FEES_TIMELINE_HI = (
    "शुल्क और समय-सीमा यहाँ निश्चित रूप से नहीं लिखी गई हैं क्योंकि आवेदन से पहले "
    "इन्हें आधिकारिक MP e-District पोर्टल पर सत्यापित करना आवश्यक है।"
)

CHECKLIST_NOTICE_EN = (
    "Preliminary preparation checklist only — these items are NOT confirmed "
    "mandatory requirements and do NOT confirm eligibility. Verify the current "
    "official document list, fees, and procedure on the MP e-District portal "
    "or at an authorized Lok Seva Kendra before applying."
)
CHECKLIST_NOTICE_HI = (
    "यह केवल प्रारंभिक तैयारी सूची है — ये बिंदु आधिकारिक रूप से अनिवार्य दस्तावेज़ "
    "नहीं माने गए हैं और न ही पात्रता की पुष्टि करते हैं। आवेदन से पहले आधिकारिक "
    "MP e-District पोर्टल या अधिकृत लोक सेवा केंद्र पर वर्तमान सूची, शुल्क और प्रक्रिया "
    "अवश्य सत्यापित करें।"
)

SERVICES: dict[str, dict] = {
    "sc_st_certificate": {
        "id": "sc_st_certificate",
        "service_id": "sc_st_certificate",
        "name": "SC/ST Caste Certificate",
        "hindi_name": "SC/ST जाति प्रमाण पत्र",
        "description": (
            "General guidance on the SC/ST caste certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में SC/ST जाति प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Caste Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for an SC/ST caste certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में SC/ST जाति प्रमाण पत्र के आवेदन से जुड़े आधिकारिक नियमों "
            "को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility depends on current Madhya Pradesh government rules. "
            "Confirm your eligibility on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता मध्य प्रदेश शासन के वर्तमान नियमों पर निर्भर करती है। "
            "कृपया आधिकारिक MP e-District पोर्टल पर अपनी पात्रता की पुष्टि करें।"
        ),
        "required_documents": (
            "Exact required documents vary by case. Confirm the latest list "
            "on the official MP e-District portal or at an authorized Lok Seva Kendra."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ मामले के अनुसार भिन्न हो सकते हैं। कृपया आधिकारिक "
            "MP e-District पोर्टल या अधिकृत लोक सेवा केंद्र पर नवीनतम सूची की पुष्टि करें।"
        ),
        "application_process": (
            "Visit the official MP e-District portal for online citizen options "
            "or ask at your nearest authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "ऑनलाइन आवेदन विकल्प के लिए आधिकारिक MP e-District पोर्टल पर जाएँ या "
            "नज़दीकी अधिकृत लोक सेवा केंद्र से जानकारी प्राप्त करें।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
    "obc_certificate": {
        "id": "obc_certificate",
        "service_id": "obc_certificate",
        "name": "OBC Caste Certificate",
        "hindi_name": "OBC जाति प्रमाण पत्र",
        "description": (
            "General guidance on the OBC caste certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में OBC जाति प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Caste Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for an OBC caste certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में OBC जाति प्रमाण पत्र के आवेदन से जुड़े आधिकारिक नियमों "
            "को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility (including category and creamy/non-creamy layer rules "
            "where applicable) must be confirmed on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता (श्रेणी और लागू क्रीमी/नॉन-क्रीमी लेयर नियमों सहित) की पुष्टि "
            "आधिकारिक MP e-District पोर्टल पर करें।"
        ),
        "required_documents": (
            "Exact required documents vary by case. Confirm the latest list "
            "on the official MP e-District portal or at an authorized Lok Seva Kendra."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ मामले के अनुसार भिन्न हो सकते हैं। कृपया आधिकारिक "
            "MP e-District पोर्टल या अधिकृत लोक सेवा केंद्र पर नवीनतम सूची की पुष्टि करें।"
        ),
        "application_process": (
            "Visit the official MP e-District portal for online citizen options "
            "or ask at your nearest authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "ऑनलाइन आवेदन विकल्प के लिए आधिकारिक MP e-District पोर्टल पर जाएँ या "
            "नज़दीकी अधिकृत लोक सेवा केंद्र से जानकारी प्राप्त करें।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
    "income_certificate": {
        "id": "income_certificate",
        "service_id": "income_certificate",
        "name": "Income Certificate",
        "hindi_name": "आय प्रमाण पत्र",
        "description": (
            "General guidance on the income certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में आय प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for an income certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में आय प्रमाण पत्र के आवेदन से जुड़े आधिकारिक नियमों "
            "को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility depends on current Madhya Pradesh government service rules. "
            "Confirm on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता मध्य प्रदेश शासन के वर्तमान सेवा नियमों पर निर्भर करती है। "
            "कृपया आधिकारिक MP e-District पोर्टल पर पुष्टि करें।"
        ),
        "required_documents": (
            "Confirm the current required document list (such as identity, address, "
            "and income declaration forms) on the official MP e-District portal."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ों (जैसे पहचान, पता और आय घोषणा पत्र) की वर्तमान सूची "
            "आधिकारिक MP e-District पोर्टल पर जाँचें।"
        ),
        "application_process": (
            "Check the official MP e-District portal for current online procedures "
            "or visit an authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "वर्तमान ऑनलाइन आवेदन प्रक्रिया के लिए आधिकारिक MP e-District पोर्टल देखें "
            "या अधिकृत लोक सेवा केंद्र पर जाएँ।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
    "domicile_certificate": {
        "id": "domicile_certificate",
        "service_id": "domicile_certificate",
        "name": "Domicile Certificate",
        "hindi_name": "निवास प्रमाण पत्र",
        "description": (
            "General guidance on the domicile (residence) certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में मूल निवासी / निवास प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for a domicile certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में निवास (मूल निवासी) प्रमाण पत्र के आवेदन से जुड़े आधिकारिक "
            "नियमों को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility depends on current Madhya Pradesh government residency rules. "
            "Confirm on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता मध्य प्रदेश शासन के वर्तमान निवास नियमों पर निर्भर करती है। "
            "कृपया आधिकारिक MP e-District पोर्टल पर पुष्टि करें।"
        ),
        "required_documents": (
            "Confirm the current required document list on the official MP e-District "
            "portal or at an authorized Lok Seva Kendra."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ों की वर्तमान सूची आधिकारिक MP e-District पोर्टल या "
            "अधिकृत लोक सेवा केंद्र पर जाँचें।"
        ),
        "application_process": (
            "Check the official MP e-District portal for current online procedures "
            "or visit an authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "वर्तमान ऑनलाइन आवेदन प्रक्रिया के लिए आधिकारिक MP e-District पोर्टल देखें "
            "या अधिकृत लोक सेवा केंद्र पर जाएँ।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
}


def _common_prep_items(service_prefix: str) -> list[dict]:
    return [
        {
            "id": f"{service_prefix}_application_form",
            "category_en": "Application",
            "category_hi": "आवेदन",
            "title_en": "Confirm current application form & self-declaration format",
            "title_hi": "वर्तमान आवेदन फ़ॉर्म और स्व-घोषणा प्रारूप की पुष्टि करें",
            "description_en": (
                "Check the official MP e-District portal for the latest form or "
                "self-declaration template before preparing paperwork."
            ),
            "description_hi": (
                "दस्तावेज़ तैयार करने से पहले आधिकारिक MP e-District पोर्टल पर "
                "नवीनतम फ़ॉर्म या स्व-घोषणा प्रारूप जाँचें।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
        {
            "id": f"{service_prefix}_identity_proof_check",
            "category_en": "Identity",
            "category_hi": "पहचान",
            "title_en": "Check accepted identity proof options",
            "title_hi": "स्वीकार्य पहचान प्रमाण के विकल्प जाँचें",
            "description_en": (
                "Confirm on the official portal which identity proof is currently "
                "accepted for your case. Do not share ID numbers in this app."
            ),
            "description_hi": (
                "आधिकारिक पोर्टल पर पुष्टि करें कि आपके मामले में कौन-सा पहचान प्रमाण "
                "मान्य है। इस ऐप में कोई आईडी नंबर साझा न करें।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
        {
            "id": f"{service_prefix}_address_proof_check",
            "category_en": "Address",
            "category_hi": "पता",
            "title_en": "Check accepted address / residence proof options",
            "title_hi": "स्वीकार्य पता / निवास प्रमाण के विकल्प जाँचें",
            "description_en": (
                "Confirm whether current address proof is requested and which "
                "supporting records are accepted."
            ),
            "description_hi": (
                "पुष्टि करें कि वर्तमान पता प्रमाण आवश्यक है या नहीं और कौन-से "
                "सहायक दस्तावेज़ स्वीकार किए जाते हैं।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
        {
            "id": f"{service_prefix}_portal_channel_check",
            "category_en": "Portal Check",
            "category_hi": "पोर्टल जाँच",
            "title_en": "Confirm fee, submission channel, and timeline",
            "title_hi": "शुल्क, आवेदन माध्यम और समय-सीमा की पुष्टि करें",
            "description_en": (
                "Check official fees (if any), whether online self-application or "
                "Lok Seva Kendra visit applies, and current processing time."
            ),
            "description_hi": (
                "आधिकारिक शुल्क (यदि लागू हो), ऑनलाइन आवेदन या लोक सेवा केंद्र जाने "
                "की आवश्यकता और वर्तमान समय-सीमा जाँचें।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
    ]


DOCUMENT_CHECKLISTS: dict[str, list[dict]] = {
    "sc_st_certificate": [
        *_common_prep_items("sc_st"),
        {
            "id": "sc_st_family_record_check",
            "category_en": "Verification",
            "category_hi": "सत्यापन",
            "title_en": "Check if prior family/ancestral category records are requested",
            "title_hi": "जाँचें कि पूर्व पारिवारिक / पैतृक श्रेणी अभिलेख आवश्यक हैं या नहीं",
            "description_en": (
                "Confirm on the official portal whether any earlier certificate or "
                "family/school record referencing category applies to your case."
            ),
            "description_hi": (
                "आधिकारिक पोर्टल पर पुष्टि करें कि आपके मामले में श्रेणी से संबंधित "
                "किसी पूर्व प्रमाण पत्र या पारिवारिक/विद्यालय अभिलेख की आवश्यकता है या नहीं।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
    ],
    "obc_certificate": [
        *_common_prep_items("obc"),
        {
            "id": "obc_layer_rule_check",
            "category_en": "Verification",
            "category_hi": "सत्यापन",
            "title_en": "Check category and creamy / non-creamy layer rules",
            "title_hi": "श्रेणी और क्रीमी / नॉन-क्रीमी लेयर नियम जाँचें",
            "description_en": (
                "Confirm on the official portal whether creamy-layer or "
                "non-creamy-layer declarations apply to your situation."
            ),
            "description_hi": (
                "आधिकारिक पोर्टल पर पुष्टि करें कि आपकी स्थिति में क्रीमी लेयर या "
                "नॉन-क्रीमी लेयर घोषणा लागू होती है या नहीं।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
        {
            "id": "obc_supporting_income_caste_check",
            "category_en": "Verification",
            "category_hi": "सत्यापन",
            "title_en": "Check if supporting family category or income records are requested",
            "title_hi": "जाँचें कि सहायक पारिवारिक श्रेणी या आय अभिलेख माँगे गए हैं या नहीं",
            "description_en": (
                "Verify which supporting records (if any) must be attached before "
                "submitting an application."
            ),
            "description_hi": (
                "आवेदन जमा करने से पहले सत्यापित करें कि कौन-से सहायक अभिलेख "
                "(यदि कोई हों) संलग्न करने हैं।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
    ],
    "income_certificate": [
        *_common_prep_items("income"),
        {
            "id": "income_declaration_check",
            "category_en": "Verification",
            "category_hi": "सत्यापन",
            "title_en": "Check accepted annual income proof or self-declaration",
            "title_hi": "स्वीकार्य वार्षिक आय प्रमाण या स्व-घोषणा जाँचें",
            "description_en": (
                "Confirm on the official portal which income documentation or "
                "self-declaration applies to your household/occupation."
            ),
            "description_hi": (
                "आधिकारिक पोर्टल पर पुष्टि करें कि आपके परिवार/व्यवसाय के लिए कौन-सा "
                "आय दस्तावेज़ या स्व-घोषणा लागू होती है।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
    ],
    "domicile_certificate": [
        *_common_prep_items("domicile"),
        {
            "id": "domicile_residency_record_check",
            "category_en": "Verification",
            "category_hi": "सत्यापन",
            "title_en": "Check applicable residency criteria and supporting records",
            "title_hi": "लागू निवास मानदंड और सहायक अभिलेख जाँचें",
            "description_en": (
                "Confirm on the official portal what residency rules and supporting "
                "local residence records apply to your case."
            ),
            "description_hi": (
                "आधिकारिक पोर्टल पर पुष्टि करें कि आपके मामले में कौन-से निवास नियम "
                "और स्थानीय निवास से जुड़े सहायक अभिलेख लागू होते हैं।"
            ),
            "source_url": OFFICIAL_PORTAL_URL,
        },
    ],
}

VERIFIED_SCHEMES: list[dict] = []

SCHEME_LIMITED_NOTICE_EN = (
    "Verified government scheme records have not been loaded yet. To avoid "
    "showing outdated or fabricated eligibility rules and deadlines, no scheme "
    "results are invented here. Please check official Madhya Pradesh portals "
    "directly — the relevant government authority makes the final eligibility decision."
)
SCHEME_LIMITED_NOTICE_HI = (
    "सत्यापित सरकारी योजना अभिलेख अभी लोड नहीं किए गए हैं। गलत या पुरानी पात्रता शर्तों "
    "और अंतिम तिथियों से बचने के लिए यहाँ कोई अनुमानित योजना डेटा नहीं दिखाया जाता। "
    "कृपया आधिकारिक मध्य प्रदेश पोर्टल सीधे देखें — अंतिम पात्रता निर्णय संबंधित "
    "सरकारी प्राधिकरण द्वारा किया जाता है।"
)
