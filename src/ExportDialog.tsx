import { useRef, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { Puppy } from './App';

type ExportDialogProps = {
    puppies: Puppy[];
    onClose: () => void;
};

export default function ExportDialog({ puppies, onClose }: ExportDialogProps) {
    const json = JSON.stringify(puppies, null, 2);
    const jsonRef = useRef<HTMLTextAreaElement>(null);
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

    const weighIns = puppies.reduce((total, puppy) => total + puppy.weights.length, 0);

    const selectAll = () => {
        const field = jsonRef.current;
        if (!field) return;
        field.focus();
        // iOS ignores select() on a read-only field; an explicit range works there.
        field.setSelectionRange(0, json.length);
    };

    const copy = async () => {
        selectAll();
        try {
            // navigator.clipboard is undefined outside a secure context, which in-app
            // browsers often are, so this is attempt one of two.
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(json);
                setStatus('copied');
                return;
            }
        } catch {
            // Blocked or denied — fall through to the older API.
        }
        try {
            // Deprecated, but it is what still works in some in-app browsers.
            setStatus(document.execCommand('copy') ? 'copied' : 'failed');
        } catch {
            setStatus('failed');
        }
    };

    // Messenger's in-app browser blocks blob: downloads, so this is the backup path,
    // not the main one.
    const download = () => {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `puppies-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Export Data</DialogTitle>
            <DialogContent>
                <Typography variant="body2" gutterBottom>
                    {puppies.length} puppies, {weighIns} weigh-ins, {json.length.toLocaleString()} characters.
                    Copy this text and send it somewhere safe — check the paste ends with{' '}
                    <code>]</code> so you know a length limit did not cut it short.
                </Typography>
                <TextField
                    inputRef={jsonRef}
                    value={json}
                    multiline
                    rows={12}
                    fullWidth
                    margin="dense"
                    spellCheck={false}
                    onFocus={selectAll}
                    slotProps={{ htmlInput: { readOnly: true, style: { fontFamily: 'monospace', fontSize: 12 } } }}
                />
                {status === 'copied' &&
                    <Typography variant="body2" color="success.main">
                        Copied to the clipboard.
                    </Typography>
                }
                {status === 'failed' &&
                    <Typography variant="body2" color="error.main">
                        This browser blocked the copy. The text above is selected — hold it and
                        choose Copy.
                    </Typography>
                }
            </DialogContent>
            <DialogActions>
                <Button onClick={download}>Download file</Button>
                <Button onClick={selectAll}>Select all</Button>
                <Button variant="contained" onClick={copy}>Copy JSON</Button>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
}
