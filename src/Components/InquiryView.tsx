import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Card,
  ThemeProvider,
  createTheme,
  Alert,
  CircularProgress,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { InquiryData } from '../types'; // change the path to match your setup
import { Link, useParams } from 'react-router-dom';

// Create a dark theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { paper: '#000' },
  },
  components: {
    // Removes the grey "elevation" tint of dark mode so the background is fully black
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

// Displays a single inquiry and lets the user answer and submit its questions
function InquiryView() {
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  // Answers stored by question id, e.g. { 3: "Good food" }
  const [answers, setAnswers] = useState<Record<number, string>>({});
  // Result of the latest submit per inquiry id (shown as a success/error alert)
  const [submitStatus, setSubmitStatus] = useState<
    Record<number, { type: 'success' | 'error'; message: string }>
  >({});
  // Whether a submit is in progress per inquiry id (disables the button, shows a spinner)
  const [submitting, setSubmitting] = useState<Record<number, boolean>>({});

  // useParams returns the URL parameters, e.g. /inquiry/3 → { id: "3" }
  const { id } = useParams();

  // Fetch only the inquiry matching the id in the URL
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}inquiry/${id}`)
      .then((res) => res.json())
      // The inquiry is returned as an object, so wrap it in a list
      .then((data) => setInquiries(data ? [data] : []))
      .catch((err) => console.error(err));
  }, [id]);

  // Store the answer for the given question
  const handleChange = (questionId: number, value: string) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  // Submit all answers of an inquiry: create a session, then post the answers to it
  const handleSubmit = async (inquiry: InquiryData) => {
    const apiUrl = import.meta.env.VITE_API_URL;
    // Mark as submitting and clear any previous status message
    setSubmitting((current) => ({ ...current, [inquiry.id]: true }));
    setSubmitStatus((current) => {
      const next = { ...current };
      delete next[inquiry.id];
      return next;
    });

    try {
      // Create a session first
      const sessionResponse = await fetch(`${apiUrl}sessions`, {
        method: 'POST',
      });

      if (!sessionResponse.ok) {
        throw new Error('Session luominen epäonnistui');
      }

      const session = await sessionResponse.json();

      // Build the request body the backend expects
      const requestBody = {
        sessionId: session.id,
        // Unanswered questions are sent as empty strings
        answers: inquiry.questions.map((question) => ({
          questionId: question.id,
          text: answers[question.id] ?? '',
        })),
      };

      // Send the answers to the backend
      const answserResponse = await fetch(`${apiUrl}answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if(!answserResponse.ok){
        throw new Error('Vastausten tallentaminen epäonnistui');
      }

      const savedAnswers = await answserResponse.json();
      console.log('Tallenetut vastaukset: ', savedAnswers);
      setSubmitStatus((current) => ({
        ...current,
        [inquiry.id]: {
          type: 'success',
          message: 'Vastaukset tallennettiin onnistuneesti.',
        },
      }));
    } catch(error){
      console.error('Vastauksien lähetys epäonnistui:', error);
      setSubmitStatus((current) => ({
        ...current,
        [inquiry.id]: {
          type: 'error',
          message: 'Vastausten tallentaminen epäonnistui. Yritä uudelleen.',
        },
      }));
    } finally {
      // Re-enable the submit button whether it succeeded or not
      setSubmitting((current) => ({ ...current, [inquiry.id]: false }));
    }
  };

  // Format the date to "DD/MM/YYYY" (finnish form).
  const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fi-FI');

  return (
    <ThemeProvider theme={darkTheme}>
    <Card sx={{minWidth: 275}} >

    {/* Link(s) to the report page of the inquiry, top right */}
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1, p: 2 }}>
      {inquiries.map((inquiry) => (
        <Button
          key={inquiry.id}
          component={Link}
          to={`/report/${inquiry.id}`}
          variant="outlined"
        >
          Report: {inquiry.title}
        </Button>
      ))}
    </Box>
    <Container maxWidth="sm" sx={{ py: 4 }}>
      {inquiries.map((inquiry) => (
          <div key={inquiry.id} style={{ marginBottom: 48 }}>
          {/* Inquiry header: title, description and deadline */}
          <Typography variant="h4" component="h1" gutterBottom>
            {inquiry.title}
          </Typography>
          <Typography color="text.secondary" gutterBottom>
            {inquiry.description}
          </Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Respond latest: {formatDate(inquiry.deadlineDate)}
          </Typography>

          {/* One expandable accordion per question */}
          {inquiry.questions.map((q, index) => (
              <Accordion key={q.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ flexGrow: 1 }}>
                  {index + 1}. {q.quest}
                </Typography>
                {/* Show "Responded" once answered, otherwise a red asterisk */}
                {answers[q.id] ? (
                    <Typography variant="body2" color="success.main" sx={{ ml: 2 }}>
                    Responded
                  </Typography>
                  ) : (
                    <Typography variant="body2" color="error" sx={{ ml: 2 }}>
                      *
                    </Typography>
                )}
              </AccordionSummary>
              <AccordionDetails>
                {q.type === 'RADIO' ? (
                  // Multiple choice: the text of the selected option is saved as the answer
                  <RadioGroup
                    value={answers[q.id] ?? ''}
                    onChange={(e) => handleChange(q.id, e.target.value)}
                  >
                    {q.options.map((opt) => (
                      <FormControlLabel key={opt} value={opt} control={<Radio />} label={opt} />
                    ))}
                  </RadioGroup>
                ) : (
                  // Free-text answer
                  <TextField
                    multiline
                    minRows={3}
                    fullWidth
                    placeholder="Kirjoita vastauksesi"
                    value={answers[q.id] ?? ''}
                    onChange={(e) => handleChange(q.id, e.target.value)}
                    />
                )}
              </AccordionDetails>
            </Accordion>
          ))}

          {/* Submit button shows a spinner while the request is in progress */}
          <Button
            variant="contained"
            sx={{ mt: 3 }}
            onClick={() => handleSubmit(inquiry)}
            disabled={submitting[inquiry.id]}
          >
            {submitting[inquiry.id] ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Submit answers'
            )}
          </Button>
          {/* Success or error message from the latest submit */}
          {submitStatus[inquiry.id] && (
            <Alert severity={submitStatus[inquiry.id].type} sx={{ mt: 2 }}>
              {submitStatus[inquiry.id].message}
            </Alert>
          )}
        </div>
      ))}
    </Container>
      </Card>
    </ThemeProvider>
  );
}

export default InquiryView;
