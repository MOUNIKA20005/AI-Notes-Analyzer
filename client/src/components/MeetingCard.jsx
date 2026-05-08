import { Link } from 'react-router-dom';

const MeetingCard = ({ meeting, onDelete }) => {
  return (
    <article className="meeting-card">
      <div className="meeting-card__header">
        <div>
          <h3>{meeting.title}</h3>
          <p>{new Date(meeting.createdAt).toLocaleString()}</p>
        </div>
        <span className="status-pill">{meeting.actionItems?.length || 0} tasks</span>
      </div>
      <p className="meeting-card__summary">{meeting.summary || 'No summary available yet.'}</p>
      <div className="meeting-card__meta">
        <span>{meeting.importantPoints?.length || 0} key points</span>
        <span>{meeting.decisions?.length || 0} decisions</span>
      </div>
      <div className="meeting-card__actions">
        <Link to={`/meetings/${meeting._id}`} className="text-link">
          View details
        </Link>
        <Link to={`/meetings/${meeting._id}/edit`} className="text-link">
          Edit
        </Link>
        <button type="button" className="text-link text-link--danger" onClick={() => onDelete(meeting._id)}>
          Delete
        </button>
      </div>
    </article>
  );
};

export default MeetingCard;
