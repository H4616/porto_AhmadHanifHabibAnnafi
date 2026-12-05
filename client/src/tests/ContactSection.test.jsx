import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactSection } from '../components/sections/ContactSection';

function createJsonResponse(body, status = 200, headers = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key) => headers[key.toLowerCase()] ?? 'application/json',
    },
    json: vi.fn().mockResolvedValue(body),
  };
}

describe('ContactSection', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('renders direct contact card with verified profile details', () => {
    render(<ContactSection />);

    expect(screen.getByRole('link', { name: /habibannafi40@gmail\.com/i })).toHaveAttribute(
      'href',
      'mailto:habibannafi40@gmail.com'
    );
    expect(screen.getByText(/082137757978/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/habib-annafi'
    );
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute(
      'href',
      'https://github.com/H4616'
    );
  });

  it('validates required fields and email format before sending API request', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<ContactSection />);

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a subject/i)).toBeInTheDocument();
    expect(screen.getByText(/message must be at least 10 characters/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Budi' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), { target: { value: 'Role' } });
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Short' } });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/message must be at least 10 characters/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('submits valid payload to POST /api/contact, shows loading then success, and resets form', async () => {
    let resolveRequest;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        })
    );
    globalThis.fetch = fetchMock;

    render(<ContactSection />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Sarah Connor' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'sarah@cyberdyne.io' },
    });
    fireEvent.change(screen.getByLabelText(/company/i), {
      target: { value: 'Cyberdyne Systems' },
    });
    fireEvent.change(screen.getByLabelText(/inquiry type/i), {
      target: { value: 'hiring' },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), {
      target: { value: 'Computer Vision Engineer Role' },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: 'We liked your YOLO + ViT + StyleGAN3-ADA thesis pipeline.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByRole('button', { name: /transmitting/i })).toBeDisabled();

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contact',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          name: 'Sarah Connor',
          email: 'sarah@cyberdyne.io',
          subject: 'Computer Vision Engineer Role',
          company: 'Cyberdyne Systems',
          inquiryType: 'hiring',
          message: 'We liked your YOLO + ViT + StyleGAN3-ADA thesis pipeline.',
        }),
      })
    );

    resolveRequest(
      createJsonResponse(
        {
          success: true,
          data: { id: 'inq-900', message: 'Message delivered' },
          error: null,
        },
        201
      )
    );

    expect(await screen.findByText(/message transmitted successfully/i)).toBeInTheDocument();
    expect(screen.getByText(/inq-900/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue('');
    expect(screen.getByLabelText(/message/i)).toHaveValue('');
  });

  it('displays specific 429 rate-limit feedback while preserving entered message', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      createJsonResponse(
        {
          success: false,
          data: null,
          error: {
            code: 'RATE_LIMITED',
            message: 'Too many contact submissions from this IP.',
            retryAfter: 45,
          },
        },
        429,
        { 'retry-after': '45' }
      )
    );

    render(<ContactSection />);

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'alex@dev.io' },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), {
      target: { value: 'Cloud Consultation' },
    });
    const draftMessage = 'Checking GCP Cloud Run collaboration availability next month.';
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: draftMessage },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/rate limit reached/i);
    expect(alert).toHaveTextContent(/45/);
    expect(screen.getByLabelText(/message/i)).toHaveValue(draftMessage);
  });

  it('shows graceful error message when backend is unreachable offline', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    render(<ContactSection />);

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'alex@dev.io' },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), {
      target: { value: 'IoT Telemetry Question' },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: 'Interested in your Duwet ESP32 pH monitoring architecture.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/unable to reach the backend server/i);
    });
  });

  it('maps server Zod array validation errors to fields and provides direct contact fallback on 500 error', async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      createJsonResponse(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid contact submission payload',
            details: [{ field: 'subject', message: 'Subject rejected by server policy.' }],
          },
        },
        400
      )
    );

    render(<ContactSection />);

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'alex@dev.io' },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), { target: { value: 'Valid Subj' } });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: 'Checking Vercel serverless validation error handling.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Subject rejected by server policy.')).toBeInTheDocument();

    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      createJsonResponse(
        {
          success: false,
          error: { code: 'INTERNAL_ERROR', message: 'Internal server error', details: [] },
        },
        500
      )
    );

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/internal server error/i);
    expect(alert).toHaveTextContent(/habibannafi40@gmail\.com/i);
  });
});
