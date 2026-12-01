import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Container,
  Typography,
  Card,
  Box,
  Button,
  ThemeProvider,
  createTheme,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { BarChart } from '@mui/x-charts/BarChart';
import type { InquiryData } from '../types';
import { useParams } from 'react-router-dom';

// Same dark theme as in InquiryView
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { paper: '#000' },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

// Answer returned by the backend (only the fields we need)
type AnswerData = {
  id: number;
  answer: string;
  question: { id: number };
};



// Shows all submitted answers of a single inquiry, grouped by question
function ReportView() {
  const [inquiry, setInquiry] = useState<InquiryData | null>(null);
  const [answers, setAnswers] = useState<AnswerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<number,boolean>>({});

// useParams returns the URL parameters, e.g. /report/3 → { id: "3" }
  const { id } = useParams();
  const inquiryId = Number(id);

  // Fetch the inquiry and the answers whenever inquiryId changes
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL;
    setLoading(true);
    setError(null);

    // Run both requests in parallel; if either fails, show an error
    Promise.all([
      fetch(`${apiUrl}inquiry/${inquiryId}`).then((r) => {
        if (!r.ok) throw new Error('Failed to fetch inquiry');
        return r.json();
      }),
      fetch(`${apiUrl}answers`).then((r) => {
        if (!r.ok) throw new Error('Failed to fetch responses');
        return r.json();
      }),
    ])
      .then(([inquiryData, answerData]: [InquiryData | null, AnswerData[]]) => {
        if (!inquiryData) throw new Error('Inquiry not found');
        setInquiry(inquiryData);
        setAnswers(answerData);
      })
      .catch((err: Error) => {
        console.error(err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [inquiryId]);

  // Get the answers for a specific question (empty answers are left out)
  const answersFor = (questionId: number) =>
    answers.filter((a) => a.question?.id === questionId && a.answer?.trim());

  // Checks if all the Accordions are open already
  const allOpen =
    !!inquiry &&
    inquiry.questions.length > 0 &&
    inquiry.questions.every((q) => expanded[q.id]);
    

  const toggleAll = () => {
    if (!inquiry) return;
    const next: Record<number, boolean> = {};
    inquiry.questions.forEach((q) => {
      next[q.id] = !allOpen;
    });
  setExpanded(next);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <Card sx={{ minWidth: 275 }}>
        <Container maxWidth="sm" sx={{ py: 4 }}>
          {loading && <CircularProgress />}
          {error && <Alert severity="error">{error}</Alert>}

          {/* Render the report only once data has loaded successfully */}
          {!loading && !error && inquiry && (
            <>
              <Typography variant="h4" component="h1" gutterBottom>
                {inquiry.title} – report
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                {inquiry.description}
              </Typography>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                <Button variant="outlined" size="small" onClick={toggleAll}>
                  {allOpen ? 'Close all' : 'Open all'}
                </Button>
              </Box>

              {/* One accordion per question, with the answer count in the header */}
              {inquiry.questions.map((q, index) => {
                const qAnswers = answersFor(q.id);
                return (
                  <Accordion key={q.id}
                  expanded= {!!expanded[q.id]}
                  onChange={(_, isOpen) =>
                    setExpanded((prev) => ({...prev, [q.id]: isOpen}))
                  }
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography sx={{ flexGrow: 1 }}>
                        {index + 1}. {q.quest}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                        {qAnswers.length} responses
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      {qAnswers.length === 0 ? (
                        <Typography color="text.secondary">No responses</Typography>
                      ) : q.type === 'RADIO' ? (
                        <>
                          <BarChart
                            height={300}
                            margin={{ left: 80, right: 20, top: 20, bottom: 20 }}
                            xAxis={[
                              {
                                scaleType: 'band',
                                data: q.options,
                                disableTicks: true,
                                tickLabelInterval: () => false,
                              },
                            ]}
                            yAxis={[{ label: 'Number of responses', min: 0, tickMinStep: 1 }]}
                            series={[
                              {
                                data: q.options.map(
                                  (option) => qAnswers.filter((answer) => answer.answer === option).length,
                                ),
                                label: 'Responses',
                              },
                            ]}
                          />
                          <div
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              display: 'grid',
                              gridTemplateColumns: `repeat(${q.options.length}, minmax(0, 1fr))`,
                              paddingLeft: 80,
                              paddingRight: 20,
                            }}
                          >
                            {q.options.map((option) => (
                              <Typography
                                key={option}
                                variant="caption"
                                component="div"
                                sx={{
                                  px: 0.25,
                                  minWidth: 0,
                                  textAlign: 'center',
                                  overflowWrap: 'break-word',
                                  whiteSpace: 'normal',
                                }}
                              >
                                {option}
                              </Typography>
                            ))}
                          </div>
                        </>
                      ) : (
                        // List the answers, separated by dividers
                        <List dense>
                          {qAnswers.map((a, i) => (
                            <div key={a.id}>
                              {i > 0 && <Divider />}
                              <ListItem>
                                <ListItemText primary={a.answer} />
                              </ListItem>
                            </div>
                          ))}
                        </List>
                      )}
                    </AccordionDetails>
                  </Accordion>
                );
              })}
            </>
          )}
        </Container>
      </Card>
    </ThemeProvider>
  );
}

export default ReportView;
