import * as Yup from "yup";

export const cervicalCancerSchema = Yup.object().shape({
  marriage_age: Yup.number().typeError("Must be a number").nullable(),
  first_intimate_relationship_age: Yup.number().typeError("Must be a number").nullable(),
  abdominal_cramp: Yup.string(),
  burning_urine: Yup.string(),
  bowel_control: Yup.string(),
  leg_swelling: Yup.string(),
  back_pain: Yup.string(),
  squatting: Yup.string(),
  role_wife: Yup.string(),
  relationship_closeness: Yup.string(),
  uneasy_discussing: Yup.string(),
  people_avoided: Yup.string(),
});
