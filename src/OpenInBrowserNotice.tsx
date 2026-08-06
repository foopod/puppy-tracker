import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

type OpenInBrowserNoticeProps = {
    onDismiss: () => void;
};

export default function OpenInBrowserNotice({ onDismiss }: OpenInBrowserNoticeProps) {
    return (
        <Box sx={{ maxWidth: 420, mx: 'auto', px: 3, py: 8, textAlign: 'center' }}>
            <Typography variant="h5" component="h1" gutterBottom>
                Open this in your browser
            </Typography>
            <Typography variant="body1" sx={{ mb: 3 }}>
                Messenger&rsquo;s built-in browser cannot save files, so exporting your puppy
                data does not work here.
            </Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
                Tap the <strong>&hellip;</strong> menu at the top of this screen and choose{' '}
                <strong>Open in browser</strong> (or <strong>Open in Safari</strong> / <strong>Open in
                Chrome</strong>), then use this address:
            </Typography>
            <Typography
                variant="body2"
                sx={{ mb: 4, fontFamily: 'monospace', overflowWrap: 'anywhere', userSelect: 'all' }}
            >
                {window.location.href}
            </Typography>
            {/* A user-agent guess can be wrong, and being locked out of the app would mean
                being locked out of the weights. This is the way back in. */}
            <Link component="button" variant="body2" onClick={onDismiss}>
                Use it here anyway
            </Link>
            <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                    Weigh-ins will save, but Export Data will not.
                </Typography>
            </Box>
        </Box>
    );
}
