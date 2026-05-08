import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MeetingFormPage = ({ mode = 'create' }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = mode === 'edit';
  const [form, setForm] = useState({ title: '', transcript: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMeeting = async () => {
      if (!isEditMode) {
        return;
      }

      try {
        const { data } = await api.get(`/meetings/${id}`);
        setForm({ title: data.title || '', transcript: data.transcript || '' });
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load meeting');
      } finally {
        setLoading(false);
      }
    };

    loadMeeting();
  }, [id, isEditMode]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleFileChange = (event) => {
    setFile(event.target.files?.[0] || null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = new FormData();
    payload.append('title', form.title);
    payload.append('transcript', form.transcript);
    if (file) {
      payload.append('file', file);
    }

    try {
      if (isEditMode) {
        await api.put(`/meetings/${id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        navigate(`/meetings/${id}`);
      } else {
        const { data } = await api.post('/meetings', payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        navigate(`/meetings/${data._id}`);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading meeting..." />;
  }

  return (
    <section className="form-page">
      <div className="hero-card hero-card--compact">
        <div>
          <p className="eyebrow">{isEditMode ? 'Edit meeting' : 'New meeting'}</p>
          <h2>{isEditMode ? 'Update the meeting title or transcript' : 'Paste notes or upload a transcript'}</h2>
        </div>
      </div>

      <form className="meeting-form" onSubmit={handleSubmit}>
        {error && <div className="alert alert--error">{error}</div>}
        <label>
          Title
          <input type="text" name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label>
          Transcript
          <textarea
            name="transcript"
            rows="12"
            placeholder="Paste your meeting transcript here..."
            value={form.transcript}
            onChange={handleChange}
          />
        </label>
        <label>
          Upload .txt file
          <input type="file" accept=".txt,text/plain" onChange={handleFileChange} />
        </label>
        <p className="hint-text">You can paste transcript text, upload a .txt file, or do both. The uploaded file takes priority.</p>
        <div className="form-actions">
          <button type="button" className="button button--ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="button button--primary" disabled={saving}>
            {saving ? 'Processing...' : isEditMode ? 'Update Meeting' : 'Save and Process'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default MeetingFormPage;
