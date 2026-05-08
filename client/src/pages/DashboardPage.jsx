import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import MeetingCard from '../components/MeetingCard';

const DashboardPage = () => {
  const [meetings, setMeetings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMeetings = async (query = '') => {
    setLoading(true);
    setError('');

    try {
      const { data } = await api.get('/meetings', { params: query ? { search: query } : {} });
      setMeetings(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load meetings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this meeting? This action cannot be undone.');
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/meetings/${id}`);
      setMeetings((current) => current.filter((meeting) => meeting._id !== id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Delete failed');
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    loadMeetings(search);
  };

  return (
    <section className="dashboard-grid">
      <div className="hero-card">
        <div>
          <p className="eyebrow">Meeting history</p>
          <h2>Track summaries, tasks, and deadlines</h2>
          <p className="muted-copy">Search past meetings or upload a new transcript to generate structured AI notes.</p>
        </div>
        <Link to="/meetings/new" className="button button--primary">
          New Meeting
        </Link>
      </div>

      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <input
          type="search"
          placeholder="Search meetings by title"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button className="button button--secondary" type="submit">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner message="Loading meetings..." />
      ) : error ? (
        <div className="alert alert--error">{error}</div>
      ) : meetings.length === 0 ? (
        <div className="empty-state">
          <h3>No meetings yet</h3>
          <p>Upload your first transcript or paste meeting notes to get started.</p>
          <Link to="/meetings/new" className="button button--primary">
            Create meeting
          </Link>
        </div>
      ) : (
        <div className="meeting-grid">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting._id} meeting={meeting} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
};

export default DashboardPage;
