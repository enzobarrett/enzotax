import React from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Typography,
} from '@mui/material';
import { getWorksheet } from '../worksheets';
import { Worksheet } from './Worksheet.jsx';

export function WorksheetRoute() {
    const { pub, ws } = useParams();
    const config = getWorksheet(pub, ws);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.100' }}>
            {/* Main Centered Worksheet Area */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    pt: 4,
                    pb: 3,
                    px: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    overflowY: 'auto',
                }}
            >
                {config ? (
                    <Worksheet config={config} />
                ) : (
                    <Typography color="text.secondary" sx={{ mt: 4 }}>
                        Worksheet <strong>/{pub}/{ws}</strong> not found.
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

