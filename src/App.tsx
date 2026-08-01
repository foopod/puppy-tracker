import { useEffect, useState } from 'react'
import './App.css'
import { Button } from '@mui/material'
import PuppyDialog from './PuppyDialog'
import WeighDialog from './WeighDialog'
import { LineChart } from '@mui/x-charts'

import puppiesData from './puppies.json'


export interface Puppy {
  name: string
  color: string
  sex: 'male' | 'female'
  weights: { date: string, weight: number }[]
}

function App() {
  const [puppies, setPuppies] = useState<Puppy[]>([])
  const [addPuppyDialogOpen, setAddPuppyDialogOpen] = useState(false)
  const [weighSessionOpen, setWeighSessionOpen] = useState(false)

  useEffect(() => {
    loadPuppiesFromLocalStorage();
  }, []);

  useEffect(() => {
    if (puppies.length > 0) {
      savePuppiesToLocalStorage(puppies);
    }
  }, [puppies]);

  const loadPuppiesFromLocalStorage = () => {
    const storedPuppies = localStorage.getItem('puppies');
    if (storedPuppies) {
      setPuppies(JSON.parse(storedPuppies));
    } else {
      setPuppies(puppiesData as Puppy[]);
    }
  };

  const savePuppiesToLocalStorage = (puppies: Puppy[]) => {
    localStorage.setItem('puppies', JSON.stringify(puppies));
  };

  if (!puppies) {
    return <div>Loading...</div>
  }

  return (
    <>
      <div>Honey's Puppies</div>
      <div>
        <LineChart
          series={puppies.map((puppy) => ({
            data: puppy.weights.map((weight) => (weight.weight)),
            label: puppy.name,
            color: puppy.color,
          }))}
          xAxis={[{ scaleType: 'point', data: puppies.flatMap((puppy) => puppy.weights.map((weight) => weight.date)), height: 28 }]}
          yAxis={[{ width: 50 }]}
          height={400}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        />
      </div>
      {/* <Button variant="outlined" onClick={() => setAddPuppyDialogOpen(true)}>
        Add Puppy
      </Button> */}
      <Button variant="outlined" onClick={() => setWeighSessionOpen(true)}>
        Weigh a Puppies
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
