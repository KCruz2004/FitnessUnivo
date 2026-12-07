import add from '@material-symbols/svg-400/rounded/add.svg?raw';
import arrowForward from '@material-symbols/svg-400/rounded/arrow_forward.svg?raw';
import cardMembership from '@material-symbols/svg-400/rounded/card_membership.svg?raw';
import close from '@material-symbols/svg-400/rounded/close.svg?raw';
import deleteIcon from '@material-symbols/svg-400/rounded/delete.svg?raw';
import directionsRun from '@material-symbols/svg-400/rounded/directions_run.svg?raw';
import edit from '@material-symbols/svg-400/rounded/edit.svg?raw';
import exercise from '@material-symbols/svg-400/rounded/exercise.svg?raw';
import filterAltOff from '@material-symbols/svg-400/rounded/filter_alt_off.svg?raw';
import fitnessCenter from '@material-symbols/svg-400/rounded/fitness_center.svg?raw';
import groups from '@material-symbols/svg-400/rounded/groups.svg?raw';
import logout from '@material-symbols/svg-400/rounded/logout.svg?raw';
import monitorWeight from '@material-symbols/svg-400/rounded/monitor_weight.svg?raw';
import person from '@material-symbols/svg-400/rounded/person.svg?raw';
import selfImprovement from '@material-symbols/svg-400/rounded/self_improvement.svg?raw';
import sportsGymnastics from '@material-symbols/svg-400/rounded/sports_gymnastics.svg?raw';
import timer from '@material-symbols/svg-400/rounded/timer.svg?raw';

const symbols = {
  add,
  arrow_forward: arrowForward,
  card_membership: cardMembership,
  close,
  delete: deleteIcon,
  directions_run: directionsRun,
  edit,
  exercise,
  filter_alt_off: filterAltOff,
  fitness_center: fitnessCenter,
  groups,
  logout,
  monitor_weight: monitorWeight,
  person,
  self_improvement: selfImprovement,
  sports_gymnastics: sportsGymnastics,
  timer
};

export function icon(name) {
  return `<span class="material-icon" aria-hidden="true">${symbols[name]}</span>`;
}
