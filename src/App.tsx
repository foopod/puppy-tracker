import { useEffect, useRef, useState } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import PuppyDialog from './PuppyDialog'
import OpenInBrowserNotice from './OpenInBrowserNotice'
import { isInAppBrowser } from './inAppBrowser'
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
const toLocalDate = (date: string) => new Date(`${date}T00:00:00`)

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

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

// Imported files come from outside the app, so check the shape before trusting it.
const isPuppyList = (value: unknown): value is Puppy[] =>
  Array.isArray(value) && value.every((puppy) =>
    puppy !== null && typeof puppy === 'object'
    && typeof puppy.name === 'string'
    && typeof puppy.color === 'string'
    && (puppy.sex === 'male' || puppy.sex === 'female')
    && Array.isArray(puppy.weights)
    && puppy.weights.every((weight: unknown) =>
      weight !== null && typeof weight === 'object'
      && typeof (weight as Puppy['weights'][number]).date === 'string'
      && typeof (weight as Puppy['weights'][number]).weight === 'number'))

function App() {
  const [puppies, setPuppies] = useState<Puppy[]>(loadPuppiesFromLocalStorage)
  const [addPuppyDialogOpen, setAddPuppyDialogOpen] = useState(false)
  const [weighSessionOpen, setWeighSessionOpen] = useState(false)
  const importInputRef = useRef<HTMLInputElement>(null)
  const [dismissedInAppWarning, setDismissedInAppWarning] = useState(false)

  const exportPuppies = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(puppies, null, 2)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `puppies-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importPuppies = async (file: File) => {
    try {
      const imported = JSON.parse(await file.text())
      if (!isPuppyList(imported)) {
        throw new Error('File does not contain a list of puppies.')
      }
      setPuppies(imported)
    } catch (error) {
      alert(`Could not import that file: ${error instanceof Error ? error.message : error}`)
    }
  }

  useEffect(() => {
    if (puppies.length > 0) {
      localStorage.setItem('puppies', JSON.stringify(puppies));
    }
  }, [puppies]);

  if (isInAppBrowser() && !dismissedInAppWarning) {
    return <OpenInBrowserNotice onDismiss={() => setDismissedInAppWarning(true)} />
  }

  // One x value per weigh-in day, shared by every series ('YYYY-MM-DD' sorts chronologically).
  const dates = [...new Set(puppies.flatMap((puppy) => puppy.weights.map((weight) => weight.date)))].sort()
  // A time scale spaces the points by elapsed days, so a skipped weigh-in leaves a real gap.
  const axisDates = dates.map(toLocalDate)

  return (
    <>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        {/* Adwaita Sans covers Thin-Black, so the weight jump below carries the title
            without needing a display face the machine may not have. */}
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: '"Adwaita Sans", "Liberation Sans", system-ui, sans-serif',
            fontSize: 'clamp(2.25rem, 7vw, 3.5rem)',
            fontWeight: 300,
            letterSpacing: '-0.035em',
            lineHeight: 1.05,
            mb: 1.5,
          }}
        >
          Honey&rsquo;s <Box component="span" sx={{ fontWeight: 800 }}>Puppies</Box>
        </Typography>
        {/* Newborns are told apart by collar colour, so the litter's own colours make the rule. */}
        <Box aria-hidden sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 0.5 }}>
          {puppies.map((puppy) => (
            <Box key={puppy.name} sx={{ width: 28, height: 4, borderRadius: 2, bgcolor: puppy.color }} />
          ))}
        </Box>
      </Box>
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
          xAxis={[{
            scaleType: 'time',
            data: axisDates,
            // Without explicit ticks the time scale invents its own (midnights, half-days),
            // which would label days nobody was weighed on.
            tickInterval: axisDates,
            valueFormatter: formatDate,
            height: 28,
          }]}
          yAxis={[{ width: 50 }]}
          height={400}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        />
      </div>
      <Stack direction="row" spacing={2} useFlexGap sx={{ mt: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button variant="outlined" onClick={() => setWeighSessionOpen(true)}>
          Weigh a Puppy
        </Button>
        <Button variant="outlined" onClick={exportPuppies}>
          Export Data
        </Button>
        <Button variant="outlined" onClick={() => importInputRef.current?.click()}>
          Import Data
        </Button>
      </Stack>
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Reset so picking the same file again still fires a change event.
          event.target.value = ''
          if (file) importPuppies(file)
        }}
      />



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
