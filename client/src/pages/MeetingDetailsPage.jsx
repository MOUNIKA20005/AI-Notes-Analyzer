import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MeetingDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingStatus, setSavingStatus] = useState('');

  useEffect(() => {
    const loadMeeting = async () => {
      try {
        const { data } = await api.get(`/meetings/${id}`);
        setMeeting(data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load meeting');
      } finally {
        setLoading(false);
      }
    };

    loadMeeting();
  }, [id]);

  const handleDelete = async () => {
    const confirmed = window.confirm('Delete this meeting?');
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/meetings/${id}`);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Delete failed');
    }
  };

  const handleStatusChange = async (itemIndex, nextStatus) => {
    if (!meeting) {
      return;
    }

    const updatedActionItems = (meeting.actionItems || []).map((item, index) =>
      index === itemIndex ? { ...item, status: nextStatus } : item
    );

    setSavingStatus(`${itemIndex}-${nextStatus}`);

    try {
      const { data } = await api.put(`/meetings/${id}`, {
        title: meeting.title,
        actionItems: updatedActionItems
      });

      setMeeting(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update task status');
    } finally {
      setSavingStatus('');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading meeting details..." />;
  }

  if (error) {
    return <div className="alert alert--error">{error}</div>;
  }

  if (!meeting) {
    return null;
  }

  return (
    <section className="detail-page">
      <div className="hero-card hero-card--compact hero-card--detail">
        <div>
          <p className="eyebrow">Meeting details</p>
          <h2>{meeting.title}</h2>
          <p className="muted-copy">Created {new Date(meeting.createdAt).toLocaleString()}</p>
        </div>
        <div className="detail-actions">
          <Link to={`/meetings/${meeting._id}/edit`} className="button button--secondary">
            Edit
          </Link>
          <button type="button" className="button button--danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="detail-grid">
        <article className="panel">
          <h3>Summary</h3>
          <p>{meeting.summary || 'No summary available.'}</p>
        </article>
        <article className="panel">
          <h3>Important Points</h3>
          <ul className="stack-list">
            {(meeting.importantPoints || []).map((point, index) => (
              <li key={`${point}-${index}`}>{point}</li>
            ))}
          </ul>
        </article>
        <article className="panel panel--wide">
          <h3>Action Items</h3>
          <div className="task-list">
            {(meeting.actionItems || []).map((item, index) => (
              <div key={`${item.task}-${index}`} className="task-row">
                <div>
                  <strong>{item.task}</strong>
                  <p>
                    {item.assignee ? `Assigned to ${item.assignee}` : 'No assignee detected'}
                    {item.deadline ? ` · Due ${item.deadline}` : ''}
                  </p>
                </div>
                <div className="task-status-group">
                  <span className="status-pill status-pill--soft">{item.status || 'open'}</span>
                  <div className="task-status-buttons">
                    {['open', 'in-progress', 'done'].map((statusValue) => (
                      <button
                        key={statusValue}
                        type="button"
                        className={`button button--tiny${(item.status || 'open') === statusValue ? ' button--tiny-active' : ' button--ghost'}`}
                        onClick={() => handleStatusChange(index, statusValue)}
                        disabled={savingStatus === `${index}-${statusValue}`}
                      >
                        {savingStatus === `${index}-${statusValue}` ? 'Saving...' : statusValue}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <h3>Decisions</h3>
          <ul className="stack-list">
            {(meeting.decisions || []).map((decision, index) => (
              <li key={`${decision}-${index}`}>{decision}</li>
            ))}
          </ul>
        </article>
        <article className="panel">
          <h3>Detected People</h3>
          <ul className="stack-list">
            {(meeting.detectedPeople || []).map((person, index) => (
              <li key={`${person}-${index}`}>{person}</li>
            ))}
          </ul>
        </article>
        <article className="panel panel--wide">
          <h3>Original Transcript</h3>
          <pre className="transcript-block">{meeting.transcript}</pre>
        </article>
      </div>
    </section>
  );
};

export default MeetingDetailsPage;
