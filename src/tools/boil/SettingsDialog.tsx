import { useState } from 'react'
import { formatNumber } from '../../shared/format.ts'
import SettingsModal from '../../shared/SettingsModal.tsx'
import Setting from '../../shared/Setting.tsx'
import Choices from '../../shared/Choices.tsx'
import Stepper from '../../shared/Stepper.tsx'
import {
  CAPACITIES, DEFAULTS, heatingDuration, LATITUDE_MAX, normalize, POWERS, tapTemperature, type Settings,
} from './water.ts'
import { formatDuration, formatLatitude, formatLitres } from './format.ts'

/** Contenance au dixième, pour des choix alignés : 1,0, 1,5, 1,7 */
const formatCapacity = (litres: number): string => {
  return formatNumber(litres, 1)
}

interface Props {
  /** Réglages en cours, repris à l'ouverture */
  settings: Settings
  /** Date de la chauffe, qui donne la température de l'eau du robinet */
  date: Date
  onApply: (settings: Settings) => void
  onCancel: () => void
}

/** Paramètres de la bouilloire et du robinet, avec la durée de chauffe qui en résulte */
const SettingsDialog = ({ settings, date, onApply, onCancel }: Props) => {
  const [power, setPower] = useState(settings.power)
  const [capacity, setCapacity] = useState(settings.capacity)
  const [latitude, setLatitude] = useState(String(settings.latitude))
  // Aperçu du résultat : une latitude incomplète reprend la valeur par défaut, le temps d'être corrigée
  const preview = normalize({ power, capacity, latitude: Number(latitude || NaN) })
  const start = tapTemperature(date, preview.latitude)
  const duration = heatingDuration(preview.capacity, preview.power, start)

  const reset = () => {
    setPower(DEFAULTS.power)
    setCapacity(DEFAULTS.capacity)
    setLatitude(String(DEFAULTS.latitude))
  }

  return (
    <SettingsModal onApply={() => onApply(preview)} onCancel={onCancel} onReset={reset}>
      <Setting label="Puissance (W)">
        <Choices values={POWERS} value={power} autoFocus onChange={setPower}/>
      </Setting>
      <Setting label="Volume max (l)">
        <Choices values={CAPACITIES} value={capacity} format={formatCapacity} onChange={setCapacity}/>
      </Setting>
      <Setting label="Latitude (°, négative au sud)" htmlFor="boil-latitude">
        <Stepper id="boil-latitude" value={latitude} min={-LATITUDE_MAX} max={LATITUDE_MAX} onChange={setLatitude}/>
      </Setting>
      <output className="summary">
        <span>Eau du robinet à {Math.round(start)} °C aujourd'hui à {formatLatitude(preview.latitude)}.</span>
        <span>{formatLitres(preview.capacity)} bouillent en {formatDuration(duration)}.</span>
      </output>
    </SettingsModal>
  )
}

export default SettingsDialog
