import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { Fragment, useState } from 'react';
import type { Puppy } from './App';
import { MenuItem, Stack } from '@mui/material';

type WeighDialogProps = {
    onSave: (puppies: Puppy[]) => void;
    onClose: () => void;
    puppies: Puppy[];
};

export default function WeighDialog({ onSave, onClose, puppies }: WeighDialogProps) {
    // en-CA formats as YYYY-MM-DD, and unlike toISOString() it uses the local day.
    const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'));
    const [puppyList] = useState(puppies);
    const [selectedPuppy, setSelectedPuppy] = useState(puppyList[0]);
    const [weights, setWeights] = useState<{ [key: string]: number }>({});

    const previousWeight = selectedPuppy.weights.at(-1)?.weight;

    const handleWeightChange = (value: string) => {
        const next = { ...weights };
        const parsed = parseFloat(value);
        if (Number.isNaN(parsed)) {
            delete next[selectedPuppy.name];
        } else {
            next[selectedPuppy.name] = parsed;
        }
        setWeights(next);
    };

    const handleSave = () => {
        const updatedPuppies = puppyList.map((puppy) => {
            const newWeight = weights[puppy.name];
            if (newWeight !== undefined) {
                // One weight per day: re-weighing a day overwrites it rather than duplicating.
                return {
                    ...puppy,
                    weights: [...puppy.weights.filter((w) => w.date !== date), { date, weight: newWeight }]
                        .sort((a, b) => a.date.localeCompare(b.date)),
                };
            }
            return puppy;
        });
        onSave(updatedPuppies);
        onClose();
    };


    return (
        <Fragment>
            <Dialog open onClose={onClose}>
                <DialogTitle>New Weights</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ py: 2 }}>
                        <TextField
                            select
                            label="Puppy"
                            value={selectedPuppy.name}
                            onChange={(e) => setSelectedPuppy(puppyList.find((p) => p.name === e.target.value) || puppyList[0])}
                            >
                            {puppyList.map((puppy) => (
                                <MenuItem key={puppy.name} value={puppy.name}>
                                    {puppy.name}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                        <TextField
                            label="Weight"
                            type="number"
                            value={weights[selectedPuppy.name] ?? ''}
                            onChange={(e) => handleWeightChange(e.target.value)}
                            placeholder={previousWeight !== undefined ? `previous: ${previousWeight}` : 'no previous weight'}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave}>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Fragment>
    );
}