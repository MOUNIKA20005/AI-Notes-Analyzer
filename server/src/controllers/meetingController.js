import Meeting from '../models/Meeting.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { analyzeTranscript } from '../services/aiService.js';
import { normalizeTranscript } from '../utils/meetingParser.js';

const readTranscriptInput = (req) => {
  const bodyTranscript = req.body.transcript?.trim();
  const fileTranscript = req.file?.buffer?.toString('utf8').trim();
  return normalizeTranscript(fileTranscript || bodyTranscript || '');
};

const buildMeetingPayload = async (req, existingMeeting = null) => {
  const transcript = readTranscriptInput(req) || existingMeeting?.transcript || '';
  const title = req.body.title?.trim() || existingMeeting?.title || '';

  if (!title) {
    throw new Error('Title is required');
  }

  if (!transcript) {
    throw new Error('Transcript text or .txt file is required');
  }

  const analysis = await analyzeTranscript(transcript);

  return {
    title,
    transcript,
    summary: analysis.summary || '',
    actionItems: (analysis.actionItems || []).map((item) => ({
      task: item.task || '',
      assignee: item.assignee || '',
      deadline: item.deadline || '',
      status: item.status || 'open'
    })),
    importantPoints: analysis.importantPoints || [],
    decisions: analysis.decisions || [],
    detectedPeople: analysis.detectedPeople || []
  };
};

const parseActionItems = (value) => {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch (error) {
      throw new Error('Invalid actionItems payload');
    }
  }

  return null;
};

export const getMeetings = asyncHandler(async (req, res) => {
  const search = req.query.search?.trim();
  const query = { createdBy: req.user._id };

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  const meetings = await Meeting.find(query).sort({ createdAt: -1 });
  res.json(meetings);
});

export const getMeetingById = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ _id: req.params.id, createdBy: req.user._id });

  if (!meeting) {
    res.status(404);
    throw new Error('Meeting not found');
  }

  res.json(meeting);
});

export const createMeeting = asyncHandler(async (req, res) => {
  const payload = await buildMeetingPayload(req);
  const meeting = await Meeting.create({
    ...payload,
    createdBy: req.user._id
  });

  res.status(201).json(meeting);
});

export const updateMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ _id: req.params.id, createdBy: req.user._id });

  if (!meeting) {
    res.status(404);
    throw new Error('Meeting not found');
  }

  const nextTitle = req.body.title?.trim();
  const hasNewTranscript = Boolean(req.body.transcript?.trim() || req.file?.buffer);
  const nextActionItems = parseActionItems(req.body.actionItems);

  if (nextTitle) {
    meeting.title = nextTitle;
  }

  if (nextActionItems) {
    meeting.actionItems = nextActionItems.map((item) => ({
      task: item.task || '',
      assignee: item.assignee || '',
      deadline: item.deadline || '',
      status: item.status || 'open'
    }));
  }

  if (hasNewTranscript) {
    const payload = await buildMeetingPayload(req, meeting);
    meeting.transcript = payload.transcript;
    meeting.summary = payload.summary;
    meeting.actionItems = payload.actionItems;
    meeting.importantPoints = payload.importantPoints;
    meeting.decisions = payload.decisions;
    meeting.detectedPeople = payload.detectedPeople;
  }

  await meeting.save();
  res.json(meeting);
});

export const deleteMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });

  if (!meeting) {
    res.status(404);
    throw new Error('Meeting not found');
  }

  res.json({ message: 'Meeting deleted successfully' });
});
