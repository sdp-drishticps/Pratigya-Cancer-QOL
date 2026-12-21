const YES_NO = ["Yes", "No"] as const;

// =====================================
// Cervical Cancer Questions
// =====================================

export const cervicalCancerFields = [
  {
    name: "marriage_age",
    label: "Age at marriage? (if applicable)",
    type: "number",
    placeholder: "Age",
  },
  {
    name: "first_intimate_relationship_age",
    label: "Age at first intimate relationship?",
    type: "number",
    placeholder: "Age",
  },
  // Disease-Specific QoL
  {
    name: "abdominal_cramp",
    label: "Cramps/discomfort in lower abdomen?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "burning_urine",
    label: "Burning urine or uncontrolled leakage?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "bowel_control",
    label: "Difficulty controlling bowel movements?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "leg_swelling",
    label: "Swelling in your legs?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "back_pain",
    label: "Continuous or on/off lower back pain?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "squatting",
    label: "Difficult to squat due to condition?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "role_wife",
    label: "Difficult to continue role as wife?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "relationship_closeness",
    label: "Closeness affected with partner?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "uneasy_discussing",
    label: "Uneasy discussing private symptoms?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
  {
    name: "people_avoided",
    label: "People avoid you due to smell/discharge?",
    type: "select",
    placeholder: "Select",
    options: [...YES_NO],
  },
];
