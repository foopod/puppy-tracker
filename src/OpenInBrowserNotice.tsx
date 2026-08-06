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
                Messenger&rsquo;s built-in browser lacks features needed in this application.
            </Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
                Tap the <strong>&hellip;</strong> menu at the top of this screen and choose{' '}
                <strong>Open in browser</strong> (or <strong>Open in Safari</strong> / <strong>Open in
                Chrome</strong>), or open use this address in your preferred browser:
            </Typography>
            <Typography
                variant="body2"
                sx={{ mb: 4, fontFamily: 'monospace', overflowWrap: 'anywhere', userSelect: 'all' }}
            >
                {window.location.href}
            </Typography>
        </Box>
    );
}
