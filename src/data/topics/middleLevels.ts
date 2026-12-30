import { SubjectTopicsBank } from './types';
import { MIDDLE_1AM_SUBJECTS } from './middle1am';
import { MIDDLE_2AM_SUBJECTS } from './middle2am';
import { MIDDLE_3AM_SUBJECTS } from './middle3am';
import { MIDDLE_4AM_SUBJECTS } from './middle4am';
import { MIDDLE_4AM_EXTRA_SUBJECTS } from './middle4amExtra';

const ALL_4AM_SUBJECTS: SubjectTopicsBank[] = [
  ...MIDDLE_4AM_SUBJECTS,
  ...MIDDLE_4AM_EXTRA_SUBJECTS,
];

export {
  MIDDLE_1AM_SUBJECTS,
  MIDDLE_2AM_SUBJECTS,
  MIDDLE_3AM_SUBJECTS,
  MIDDLE_4AM_SUBJECTS,
  MIDDLE_4AM_EXTRA_SUBJECTS,
};

export const MIDDLE_SUBJECTS_BY_YEAR: Record<'1am' | '2am' | '3am' | '4am', SubjectTopicsBank[]> = {
  '1am': MIDDLE_1AM_SUBJECTS,
  '2am': MIDDLE_2AM_SUBJECTS,
  '3am': MIDDLE_3AM_SUBJECTS,
  '4am': ALL_4AM_SUBJECTS,
};
