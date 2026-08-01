import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { Fragment, useState } from 'react';
import { MuiColorInput } from 'mui-color-input';
import { MenuItem } from '@mui/material';

type PuppyDialogProps = {
    onSave: (name: string, color: string, sex: 'male' | 'female') => void;
    onClose: () => void;
};

export default function PuppyDialog({ onSave, onClose }: PuppyDialogProps) {
    const [name, setName] = useState('');
    const [color, setColor] = useState('#000000');
    const [sex, setSex] = useState<'male' | 'female'>('male');


    return (
        <Fragment>
            <Dialog open onClose={onClose}>
                <DialogTitle>Add Puppy</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        required
                        margin="dense"
                        id="name"
                        name="name"
                        label="Puppy Name"
                        type="text"
                        fullWidth
                        variant="standard"
                        onChange={(e) => setName(e.target.value)}
                    />
                    <TextField
                        select
                        label="Sex"
                        value={sex}
                        onChange={(e) => setSex(e.target.value as 'male' | 'female')}
                        >
                        <MenuItem value="male">Male</MenuItem>
                        <MenuItem value="female">Female</MenuItem>
                    </TextField>
                    <MuiColorInput format="hex" value={color} onChange={(newColor) => setColor(newColor)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button onClick={() => onSave(name, color, sex)}>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Fragment>
    );
}