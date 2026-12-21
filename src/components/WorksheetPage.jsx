import React, { memo, useMemo } from 'react';
import { Box, Paper } from '@mui/material';
import { Page } from 'react-pdf';

export const WorksheetPage = memo(function WorksheetPage({
                                                             page,
                                                             rawInputs,
                                                             values,
                                                             onInputChange,
                                                             width = 1500,
                                                             testMode = false,
                                                             capturedLines = [],
                                                             onMeasureClick,
                                                         }) {
    const handleOverlayClick = (e) => {
        if (!testMode || !onMeasureClick) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const bottomY = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
        const left = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
        onMeasureClick({ pageNumber: page.pageNumber, bottomY, left });
    };

    const pageCapturedLines = useMemo(
        () => capturedLines.filter((l) => l.pageNumber === page.pageNumber),
        [capturedLines, page.pageNumber]
    );

    const scaledFontSize = `${(0.75 * (width / 850)).toFixed(3)}rem`;

    return (
        <Paper
            elevation={3}
            sx={{
                position: 'relative',
                width: 'fit-content',
                mx: 'auto',
                mb: 3,
                bgcolor: 'background.paper',
            }}
        >
            <Page
                pageNumber={page.pageNumber}
                width={width}
                renderTextLayer={false}
                renderAnnotationLayer={false}
            />

            {/* Overlay Container */}
            <Box
                onClick={handleOverlayClick}
                sx={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: testMode ? 'auto' : 'none',
                    cursor: testMode ? 'crosshair' : 'default',
                }}
            >
                {/* Dashed preview boxes for Test Mode */}
                {testMode &&
                    pageCapturedLines.map((line) => (
                        <Box
                            key={line.id}
                            sx={{
                                position: 'absolute',
                                top: `${line.top}%`,
                                left: `${line.left}%`,
                                width: `${line.width}%`,
                                height: `${line.height}%`,
                                border: '1.5px dashed',
                                borderColor: 'error.main',
                                bgcolor: 'rgba(211, 47, 47, 0.14)',
                                pointerEvents: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                px: 0.5,
                                fontFamily: 'monospace',
                                fontSize: '0.65rem',
                                color: 'error.dark',
                                fontWeight: 700,
                            }}
                        >
                            {line.id}
                        </Box>
                    ))}

                {/* Lightweight MUI-Styled Entry Boxes */}
                {page.fields.map((field) => {
                    const isCalc = field.type === 'calculated';
                    const displayValue = isCalc
                        ? (values[field.id] ?? 0).toFixed(2)
                        : (rawInputs[field.id] ?? '');

                    return (
                        <Box
                            key={field.id}
                            component="input"
                            type="text"
                            inputMode="decimal"
                            readOnly={isCalc}
                            aria-label={`Line ${field.id}`}
                            value={displayValue}
                            onChange={(e) => onInputChange(field.id, e.target.value)}
                            sx={{
                                position: 'absolute',
                                top: `${field.top}%`,
                                left: `${field.left}%`,
                                width: `${field.width}%`,
                                height: `${field.height}%`,
                                boxSizing: 'border-box',
                                pointerEvents: testMode ? 'none' : 'auto',
                                textAlign: 'right',
                                fontFamily: 'monospace',
                                fontSize: scaledFontSize,
                                px: 0.75,
                                py: 0,
                                borderRadius: '3px',
                                border: '1px solid',
                                borderColor: isCalc ? 'primary.main' : 'rgba(0, 0, 0, 0.28)',
                                bgcolor: isCalc ? 'rgba(25, 118, 210, 0.1)' : 'rgba(255, 253, 231, 0.85)',
                                fontWeight: isCalc ? 700 : 400,
                                color: isCalc ? 'primary.dark' : 'text.primary',
                                '&:hover': {
                                    borderColor: 'primary.main',
                                },
                                '&:focus': {
                                    outline: 'none',
                                    borderColor: 'primary.main',
                                    boxShadow: (theme) => `0 0 0 1px ${theme.palette.primary.main}`,
                                    bgcolor: isCalc ? 'rgba(25, 118, 210, 0.1)' : '#fff',
                                },
                            }}
                        />
                    );
                })}
            </Box>
        </Paper>
    );
});
