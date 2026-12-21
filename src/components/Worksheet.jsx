import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    ButtonGroup,
    TextField,
} from '@mui/material';
import { Document, pdfjs } from 'react-pdf';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { WorksheetPage } from './WorksheetPage';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const DEFAULT_WIDTH = 1250;
const PINNED_LEFT = 82.3;
const BOX_WIDTH = 10;
const BOX_HEIGHT = 1.6;

export function Worksheet({ config }) {
    const [rawInputs, setRawInputs] = useState({});
    const [testMode, setTestMode] = useState(false);
    const [capturedLines, setCapturedLines] = useState([]);
    const [pageWidth, setPageWidth] = useState(DEFAULT_WIDTH);
    const [copied, setCopied] = useState(false);

    // Reset state when switching worksheets
    useEffect(() => {
        setRawInputs({});
        setCapturedLines([]);
    }, [config.pub, config.ws]);

    // Register console command: run `wsTest()` in DevTools console
    useEffect(() => {
        window.wsTest = (forceState) => {
            setTestMode((prev) => {
                const next = typeof forceState === 'boolean' ? forceState : !prev;
                console.log(`%c[enzotax] Test Mode: ${next ? 'ON' : 'OFF'}`, 'color: #1976d2; font-weight: bold;');
                return next;
            });
        };

        return () => {
            delete window.wsTest;
        };
    }, []);

    const values = useMemo(() => {
        const scope = {};

        for (const page of config.pages) {
            for (const field of page.fields) {
                if (field.type === 'input') {
                    const parsed = parseFloat((rawInputs[field.id] || '').replace(/,/g, ''));
                    scope[field.id] = Number.isFinite(parsed) ? Math.round(parsed) : 0;
                } else if (field.type === 'calculated' && field.compute) {
                    scope[field.id] = Math.round(field.compute(scope));
                }
            }
        }

        return scope;
    }, [rawInputs, config]);

    const handleInputChange = useCallback((id, value) => {
        setRawInputs((prev) => ({ ...prev, [id]: value }));
    }, []);

    const handleMeasureClick = useCallback(({ pageNumber, bottomY }) => {
        const top = Number(Math.max(0, bottomY - BOX_HEIGHT).toFixed(1));
        setCapturedLines((prev) => [
            ...prev,
            {
                pageNumber,
                id: `line_${prev.length + 1}`,
                top,
                left: PINNED_LEFT,
                width: BOX_WIDTH,
                height: BOX_HEIGHT,
            },
        ]);
        setCopied(false);
    }, []);

    const accumulatedCode = useMemo(() => {
        if (capturedLines.length === 0) return '';

        return capturedLines
            .map((line, index) => {
                const showPageHeader =
                    index === 0 || capturedLines[index - 1].pageNumber !== line.pageNumber;
                const header = showPageHeader ? `// Page ${line.pageNumber}\n` : '';
                return `${header}{ id: '${line.id}', type: 'input', top: ${line.top}, left: ${line.left}, width: ${line.width}, height: ${line.height} },`;
            })
            .join('\n');
    }, [capturedLines]);

    const handleCopyAll = () => {
        if (!accumulatedCode) return;
        navigator.clipboard?.writeText(accumulatedCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const zoomPercent = Math.round((pageWidth / DEFAULT_WIDTH) * 100);

    return (
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Centered, Non-Sticky Zoom Pill */}
            <Paper
                elevation={2}
                sx={{
                    mb: 5, // <-- Increase bottom margin (e.g., 4 = 32px, 5 = 40px)
                    borderRadius: 999,
                    overflow: 'hidden',
                    bgcolor: 'background.paper',
                }}
            >
                <ButtonGroup
                    size="medium" // <-- Bumps up base button sizing from 'small'
                    variant="text"
                    aria-label="PDF zoom pill"
                    sx={{
                        '& .MuiButton-root': {
                            minWidth: 48,
                            px: 2,
                            py: 0.75,
                            fontSize: '.9rem', // <-- Bigger font size (default was ~0.8125rem)
                            fontWeight: 600,
                        },
                    }}
                >
                    <Button
                        onClick={() => setPageWidth((w) => Math.max(650, w - 100))}
                        disabled={pageWidth <= 650}
                    >
                        −
                    </Button>
                    <Button onClick={() => setPageWidth(DEFAULT_WIDTH)} title="Reset zoom">
                        {zoomPercent}%
                    </Button>
                    <Button
                        onClick={() => setPageWidth((w) => Math.min(1550, w + 100))}
                        disabled={pageWidth >= 1550}
                    >
                        +
                    </Button>
                </ButtonGroup>
            </Paper>


            {/* Accumulated Config Output Box (Only visible after running `wsTest()` in console) */}
            {testMode && (
                <Paper
                    elevation={2}
                    sx={{
                        width: '100%',
                        maxWidth: pageWidth,
                        p: 2,
                        mb: 2,
                        bgcolor: 'grey.50',
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            CAPTURED FIELDS ({capturedLines.length}) — Click bottom-left of any IRS line (left: {PINNED_LEFT}, width: {BOX_WIDTH})
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                                size="small"
                                variant="outlined"
                                disabled={capturedLines.length === 0}
                                onClick={() => setCapturedLines((prev) => prev.slice(0, -1))}
                            >
                                Undo Last
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                disabled={capturedLines.length === 0}
                                onClick={() => setCapturedLines([])}
                            >
                                Clear Lines
                            </Button>
                            <Button
                                size="small"
                                variant="contained"
                                disabled={capturedLines.length === 0}
                                onClick={handleCopyAll}
                            >
                                {copied ? 'Copied!' : 'Copy All'}
                            </Button>
                            <Button
                                size="small"
                                variant="text"
                                onClick={() => setTestMode(false)}
                            >
                                Hide
                            </Button>
                        </Box>
                    </Box>

                    <TextField
                        multiline
                        fullWidth
                        minRows={3}
                        maxRows={8}
                        placeholder="Click any IRS line on the PDF below to accumulate field config lines here..."
                        value={accumulatedCode}
                        slotProps={{
                            input: {
                                readOnly: true,
                                sx: {
                                    fontFamily: 'monospace',
                                    fontSize: '0.8rem',
                                    bgcolor: 'background.paper',
                                },
                            },
                        }}
                    />
                </Paper>
            )}

            {/* PDF Pages */}
            <Document file={config.pdfUrl}>
                {config.pages.map((page) => (
                    <WorksheetPage
                        key={page.pageNumber}
                        page={page}
                        rawInputs={rawInputs}
                        values={values}
                        onInputChange={handleInputChange}
                        width={pageWidth}
                        testMode={testMode}
                        capturedLines={capturedLines}
                        onMeasureClick={handleMeasureClick}
                    />
                ))}
            </Document>
        </Box>
    );
}
