import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { Fragment, useState } from 'react';
import type { Puppy } from './App';
import { MenuItem } from '@mui/material';

type WeighDialogProps = {
    onSave: (puppies: Puppy[]) => void;
    onClose: () => void;
    puppies: Puppy[];
};

export default function WeighDialog({ onSave, onClose, puppies }: WeighDialogProps) {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [puppyList, _] = useState(puppies);
    const [selectedPuppy, setSelectedPuppy] = useState(puppyList[0]); // For simplicity, we are only handling the first puppy in this example
    const [weights, setWeights] = useState<{ [key: string]: number }>({});

    const handleSave = () => {
        const updatedPuppies = puppyList.map((puppy) => {
            const newWeight = weights[puppy.name];
            if (newWeight !== undefined) {
                return {
                    ...puppy,
                    weights: [...puppy.weights, { date: new Date().toISOString(), weight: newWeight }],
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
                    <DialogContentText>
                        {selectedPuppy.name} (previous weight: {selectedPuppy.weights.length > 0 ? selectedPuppy.weights[selectedPuppy.weights.length - 1].weight : 'N/A'})
                   </DialogContentText>
                    <TextField
                        label="Date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                    <TextField
                        label={`weight`}
                        type="number"
                        value={weights[selectedPuppy.name] || ''}
                        onChange={(e) => setWeights({ ...weights, [selectedPuppy.name]: parseFloat(e.target.value) })}
                    />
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