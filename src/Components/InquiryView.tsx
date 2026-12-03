import { useEffect, useState } from 'react';
import {
  Button,
  Box,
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
import type { InquiryData } from '../types'; // change the path to match your setup
import { useParams } from 'react-router-dom';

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
  // useParams returns the URL parameters, e.g. /inquiry/3 → { id: "3" }
  const { id } = useParams();
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  // Answers stored by question id, e.g. { 3: "Good food" }
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [questionPosition, setQuestionPosition] = useState<{
    inquiryId: string | undefined;
    index: number;
  }>({ inquiryId: id, index: 0 });
  if (questionPosition.inquiryId !== id) {
    setQuestionPosition({ inquiryId: id, index: 0 });
  }
  const currentQuestionIndex =
    questionPosition.inquiryId === id ? questionPosition.index : 0;
  // Result of the latest submit per inquiry id (shown as a success/error alert)
  const [submitStatus, setSubmitStatus] = useState<
    Record<number, { type: 'success' | 'error'; message: string }>
  >({});
  // Whether a submit is in progress per inquiry id (disables the button, shows a spinner)
  const [submitting, setSubmitting] = useState<Record<number, boolean>>({});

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
    setAnswers((current) => ({ ...current, [questionId]: value }));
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
        throw new Error('Failed to create session');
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
        throw new Error('Failed to save responses');
      }

      const savedAnswers = await answserResponse.json();
      console.log('Saved responses: ', savedAnswers);
      setSubmitStatus((current) => ({
        ...current,
        [inquiry.id]: {
          type: 'success',
          message: 'Responses saved succesfully.',
        },
      }));
    } catch(error){
      console.error('Failed to save answers:', error);
      setSubmitStatus((current) => ({
        ...current,
        [inquiry.id]: {
          type: 'error',
          message: 'Failed to save responses. Try again.',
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

  
    <Container maxWidth="sm" sx={{ py: 4 }}>
      {inquiries.map((inquiry) => {
        const question = inquiry.questions[currentQuestionIndex];
        const isLastQuestion =
          currentQuestionIndex === inquiry.questions.length - 1;

        return (
          <div key={inquiry.id} style={{ marginBottom: 48 }}>
          {/* Inquiry header: title, description and deadline */}
          <Typography variant="h4" component="h1" gutterBottom>
            {inquiry.title}
          </Typography>
          <Typography color="text.secondary" gutterBottom>
            {inquiry.description}
          </Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Please, respond by: {formatDate(inquiry.deadlineDate)}
          </Typography>

          {inquiry.questions.length === 0 ? (
            <>
              <Typography color="text.secondary">
                This inquiry has no questions.
              </Typography>
              <Button
                variant="contained"
                sx={{ mt: 3 }}
                onClick={() => handleSubmit(inquiry)}
                disabled={submitting[inquiry.id]}
              >
                {submitting[inquiry.id] ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Submit your response'
                )}
              </Button>
            </>
          ) : (
            <>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Question {currentQuestionIndex + 1} of {inquiry.questions.length}
              </Typography>
              <Typography variant="h6" component="h2" gutterBottom>
                {question.quest}
              </Typography>
              {question.type === 'RADIO' ? (
                <RadioGroup
                  value={answers[question.id] ?? ''}
                  onChange={(e) => handleChange(question.id, e.target.value)}
                >
                  {question.options.map((option) => (
                    <FormControlLabel
                      key={option}
                      value={option}
                      control={<Radio />}
                      label={option}
                    />
                  ))}
                </RadioGroup>
              ) : (
                <TextField
                  multiline
                  minRows={3}
                  fullWidth
                  placeholder="Write your response"
                  value={answers[question.id] ?? ''}
                  onChange={(e) => handleChange(question.id, e.target.value)}
                />
              )}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button
                  variant="outlined"
                  disabled={currentQuestionIndex === 0}
                  onClick={() =>
                    setQuestionPosition({
                      inquiryId: id,
                      index: Math.max(0, currentQuestionIndex - 1),
                    })
                  }
                >
                  Back
                </Button>
                {isLastQuestion ? (
                  <Button
                    variant="contained"
                    onClick={() => handleSubmit(inquiry)}
                    disabled={submitting[inquiry.id]}
                  >
                    {submitting[inquiry.id] ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Submit your response'
                    )}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={() =>
                      setQuestionPosition({
                        inquiryId: id,
                        index: Math.min(
                          inquiry.questions.length - 1,
                          currentQuestionIndex + 1,
                        ),
                      })
                    }
                  >
                    Next
                  </Button>
                )}
              </Box>
            </>
          )}
          {/* Success or error message from the latest submit */}
          {submitStatus[inquiry.id] && (
            <Alert severity={submitStatus[inquiry.id].type} sx={{ mt: 2 }}>
              {submitStatus[inquiry.id].message}
            </Alert>
          )}
        </div>
        );
      })}
    </Container>
      </Card>
    </ThemeProvider>
  );
}

export default InquiryView;
