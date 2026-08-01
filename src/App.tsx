import { useEffect, useState } from 'react'
import { Button, Typography } from '@mui/material'
import PuppyDialog from './PuppyDialog'
import WeighDialog from './WeighDialog'
import { LineChart } from '@mui/x-charts'

import puppiesData from './puppies.json'


export interface Puppy {
  name: string
  color: string
  sex: 'male' | 'female'
  /** date is a plain calendar day, 'YYYY-MM-DD' — no time information. */
  weights: { date: string, weight: number }[]
}

// Appending T00:00:00 keeps the day local; bare 'YYYY-MM-DD' parses as UTC and
// would render as the previous day west of Greenwich.
const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

const loadPuppiesFromLocalStorage = (): Puppy[] => {
  const storedPuppies = localStorage.getItem('puppies');
  if (!storedPuppies) {
    return puppiesData as Puppy[];
  }
  // Weights used to be saved as full ISO timestamps; keep only the calendar day.
  return (JSON.parse(storedPuppies) as Puppy[]).map((puppy) => ({
    ...puppy,
    weights: puppy.weights.map((weight) => ({ ...weight, date: weight.date.slice(0, 10) })),
  }));
};

function App() {
  const [puppies, setPuppies] = useState<Puppy[]>(loadPuppiesFromLocalStorage)
  const [addPuppyDialogOpen, setAddPuppyDialogOpen] = useState(false)
  const [weighSessionOpen, setWeighSessionOpen] = useState(false)

  useEffect(() => {
    if (puppies.length > 0) {
      localStorage.setItem('puppies', JSON.stringify(puppies));
    }
  }, [puppies]);

  // One x value per weigh-in day, shared by every series ('YYYY-MM-DD' sorts chronologically).
  const dates = [...new Set(puppies.flatMap((puppy) => puppy.weights.map((weight) => weight.date)))].sort()

  return (
    <>
      <Typography variant="h3" component="h1" gutterBottom>
        Honey's Puppies
      </Typography>
      <div>
        <LineChart
          series={puppies.map((puppy) => {
            const byDate = new Map(puppy.weights.map((weight) => [weight.date, weight.weight]))
            return {
              data: dates.map((date) => byDate.get(date) ?? null),
              label: puppy.name,
              color: puppy.color,
              connectNulls: true,
            }
          })}
          xAxis={[{ scaleType: 'point', data: dates, valueFormatter: formatDate, height: 28 }]}
          yAxis={[{ width: 50 }]}
          height={400}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        />
      </div>
      {/* <Button variant="outlined" onClick={() => setAddPuppyDialogOpen(true)}>
        Add Puppy
      </Button> */}
      <Button variant="outlined" onClick={() => setWeighSessionOpen(true)}>
        Weigh a Puppy
      </Button>



      {addPuppyDialogOpen &&
        <PuppyDialog
          onSave={(name, color, sex) => {
            setPuppies([...puppies, { name, color, sex, weights: [] }])
            setAddPuppyDialogOpen(false)
          }}
          onClose={() => setAddPuppyDialogOpen(false)}
        />
      }
      {weighSessionOpen &&
        <WeighDialog
          puppies={puppies}
          onSave={(updatedPuppies) => {
            setPuppies(updatedPuppies)
            setWeighSessionOpen(false)
          }}
          onClose={() => setWeighSessionOpen(false)}
        />
      }
    </>
  )
}

export default App
