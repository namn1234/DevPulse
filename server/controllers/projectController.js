import Project from '../models/Project.js';
import Session from '../models/Session.js';

export const createProject = async (req, res, next) => {
  const { name, description, techStack, status, repoUrl } = req.body;

  try {
    const project = await Project.create({
      userId: req.user._id,
      name,
      description: description || '',
      techStack: techStack || [],
      status: status || 'active',
      repoUrl: repoUrl || '',
      milestones: [],
      bugs: [],
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ userId: req.user._id }).sort({ createdAt: -1 });

    // Aggregate hours for each project
    const projectsWithHours = await Promise.all(
      projects.map(async (project) => {
        const sessions = await Session.find({ projectId: project._id });
        const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
        return {
          ...project.toObject(),
          totalHours: Math.round((totalMinutes / 60) * 10) / 10, // round to 1 decimal place
        };
      })
    );

    res.json(projectsWithHours);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get aggregated hours
    const sessions = await Session.find({ projectId: project._id });
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

    // Mini charts calculations:
    // 1. Hours per week (last 4 weeks)
    const weeksData = {};
    const now = new Date();
    for (let i = 3; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i * 7);
      // Get start of that week
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
      const startOfWeek = new Date(d.setDate(diff));
      const startStr = startOfWeek.toISOString().split('T')[0];
      weeksData[startStr] = { name: `Week of ${startStr.slice(5)}`, hours: 0 };
    }

    sessions.forEach((s) => {
      const sDate = new Date(s.startTime);
      // Find which week boundary it belongs to
      Object.keys(weeksData).forEach((weekStr) => {
        const wDate = new Date(weekStr);
        const wEnd = new Date(wDate);
        wEnd.setDate(wEnd.getDate() + 7);
        if (sDate >= wDate && sDate < wEnd) {
          weeksData[weekStr].hours += (s.durationMinutes || 0) / 60;
        }
      });
    });

    const hoursPerWeek = Object.values(weeksData).map(w => ({
      ...w,
      hours: Math.round(w.hours * 10) / 10,
    }));

    // 2. Bugs stats: open vs fixed
    const totalBugs = project.bugs.length;
    const openBugs = project.bugs.filter(b => b.status === 'open').length;
    const fixedBugs = totalBugs - openBugs;

    res.json({
      project: {
        ...project.toObject(),
        totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      },
      stats: {
        hoursPerWeek,
        bugs: {
          total: totalBugs,
          open: openBugs,
          fixed: fixedBugs,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  const { name, description, techStack, status, repoUrl, milestones } = req.body;

  try {
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (techStack) project.techStack = techStack;
    if (status) project.status = status;
    if (repoUrl !== undefined) project.repoUrl = repoUrl;
    if (milestones) project.milestones = milestones;

    await project.save();
    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Unset projectId on all associated sessions
    await Session.updateMany({ projectId: req.params.id }, { $set: { projectId: null } });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Bugs tracking controllers
export const addBug = async (req, res, next) => {
  const { title, severity } = req.body;

  try {
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.bugs.push({
      title,
      severity: severity || 'medium',
      status: 'open',
    });

    await project.save();
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const updateBug = async (req, res, next) => {
  const { title, severity, status } = req.body;

  try {
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const bug = project.bugs.id(req.params.bugId);
    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }

    if (title) bug.title = title;
    if (severity) bug.severity = severity;
    if (status) {
      bug.status = status;
      if (status === 'fixed') {
        bug.fixedAt = new Date();
      } else {
        bug.fixedAt = null;
      }
    }

    await project.save();
    res.json(project);
  } catch (error) {
    next(error);
  }
};
