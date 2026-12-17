import { formatTenths } from '../../shared/format.ts'
import { useStored } from '../../shared/storage.ts'
import Choices from '../../shared/Choices.tsx'
import Percent from '../../shared/Percent.tsx'
import Bar from '../week/Bar.tsx'
import { awakeHours, progress, type Days } from '../week/progress.ts'

const WAKE = 9
const SLEEP = 23
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

/** Jours de la semaine lus dans le localStorage : 7 par défaut */
const parseDays = (value: unknown): Days => {
  return value === 5 ? 5 : 7
}

interface Props {
  now: number
}

/** Carte Semaine : la part écoulée de la semaine éveillée, comme l'outil Semaine, sur 5 ou 7 jours */
const WeekCard = ({ now }: Props) => {
  const [days, setDays] = useStored('welcome.days', parseDays)
  const settings = { days, wake: WAKE, sleep: SLEEP }
  const ratio = progress(new Date(now), settings)
  const percent = formatTenths(ratio)
  const total = days * awakeHours(settings)
  const span = `${days === 5 ? 'du lundi au vendredi' : 'du lundi au dimanche'}, de ${WAKE} h à ${SLEEP} h`

  return (
    <section className="card week-card" aria-labelledby="welcome-week">
      <div className="card-head">
        <h2 className="card-title" id="welcome-week">Semaine</h2>
        <Choices values={[5, 7] as Days[]} value={days} format={value => `${value} jours`} onChange={setDays}/>
      </div>
      <p className="reading" aria-hidden="true"><Percent value={percent}/></p>
      <div className="week-scale">
        <Bar days={days} ratio={ratio} label={`${percent} % de la semaine écoulés`}/>
        <div className="letters" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }} aria-hidden="true">
          {LETTERS.slice(0, days).map((letter, day) => <span key={day}>{letter}</span>)}
        </div>
      </div>
      <p className="caption">
        {ratio >= 1
          ? `Semaine terminée : ${total} h sur ${total} h, ${span}.`
          : `${Math.round(ratio * total)} h écoulées sur ${total} h, ${span}.`}
      </p>
    </section>
  )
}

export default WeekCard
