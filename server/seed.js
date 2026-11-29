require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Project = require('./models/Project');
const Proposal = require('./models/Proposal');
const Review = require('./models/Review');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Review.deleteMany({}),
      Proposal.deleteMany({}),
      Project.deleteMany({}),
      User.deleteMany({}),
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@gighub.dev',
      password: 'password123',
      role: 'admin',
      profile: {
        title: 'Platform Administrator',
        bio: 'Overseeing GigHub marketplace operations and quality.',
        location: 'San Francisco, CA',
      },
    });

    const [client1, client2] = await User.create([
      {
        name: 'Aarav Mehta',
        email: 'client@gighub.dev',
        password: 'password123',
        role: 'client',
        profile: {
          title: 'Product Lead at FinPulse',
          bio: 'Building modern fintech web apps and hiring top freelance engineers.',
          location: 'Bengaluru, India',
        },
      },
      {
        name: 'Elena Vance',
        email: 'elena@gighub.dev',
        password: 'password123',
        role: 'client',
        profile: {
          title: 'Founder at StudioVance',
          bio: 'Looking for full-stack developers and UI designers for SaaS products.',
          location: 'London, UK',
        },
      },
    ]);

    const [freelancer1, freelancer2, freelancer3] = await User.create([
      {
        name: 'Riya Sharma',
        email: 'freelancer@gighub.dev',
        password: 'password123',
        role: 'freelancer',
        profile: {
          title: 'Senior MERN Stack Developer',
          bio: '6+ years building scalable React, Node.js, and MongoDB applications.',
          skills: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript'],
          hourlyRate: 55,
          portfolioUrl: 'https://riyasharma.dev',
          location: 'Pune, India',
        },
      },
      {
        name: 'Marcus Chen',
        email: 'marcus@gighub.dev',
        password: 'password123',
        role: 'freelancer',
        profile: {
          title: 'Full-Stack & API Architect',
          bio: 'Specialized in REST APIs, payment integrations, and cloud deployments.',
          skills: ['Node.js', 'Express', 'MongoDB', 'React', 'Docker'],
          hourlyRate: 65,
          portfolioUrl: 'https://marcuschen.io',
          location: 'Toronto, Canada',
        },
      },
      {
        name: 'Sofia Patel',
        email: 'sofia@gighub.dev',
        password: 'password123',
        role: 'freelancer',
        profile: {
          title: 'Frontend & UI/UX Engineer',
          bio: 'Crafting clean, accessible React interfaces with modern CSS.',
          skills: ['React', 'CSS', 'Figma', 'JavaScript', 'Tailwind'],
          hourlyRate: 45,
          portfolioUrl: 'https://sofiapatel.design',
          location: 'Austin, TX',
        },
      },
    ]);

    const now = new Date();
    const daysFromNow = (d) => new Date(now.getTime() + d * 86400000);
    const daysAgo = (d) => new Date(now.getTime() - d * 86400000);

    // 1. Completed project 1 (Riya)
    const projCompleted1 = await Project.create({
      client: client1._id,
      title: 'SaaS Analytics Dashboard in React & Express',
      description:
        'Build a multi-tenant analytics dashboard with role-based access, JWT auth, and MongoDB aggregation charts.',
      category: 'Web Development',
      budget: 2400,
      skills: ['React', 'Node.js', 'Express', 'MongoDB'],
      deadline: daysAgo(10),
      status: 'completed',
      selectedFreelancer: freelancer1._id,
      agreedAmount: 2250,
      completedAt: daysAgo(12),
    });

    const propCompleted1 = await Proposal.create({
      project: projCompleted1._id,
      freelancer: freelancer1._id,
      coverLetter:
        'I have built 5+ SaaS analytics dashboards with MongoDB aggregation pipelines and React Context API.',
      bidAmount: 2250,
      deliveryDays: 14,
      status: 'accepted',
    });

    projCompleted1.acceptedProposal = propCompleted1._id;
    await projCompleted1.save();

    await Proposal.create({
      project: projCompleted1._id,
      freelancer: freelancer2._id,
      coverLetter: 'Happy to architect the backend and aggregation queries.',
      bidAmount: 2400,
      deliveryDays: 18,
      status: 'rejected',
    });

    await Review.create({
      project: projCompleted1._id,
      client: client1._id,
      freelancer: freelancer1._id,
      rating: 5,
      comment: 'Outstanding delivery! Clean code, fast communication, and ahead of schedule.',
    });

    // 2. Completed project 2 (Riya)
    const projCompleted2 = await Project.create({
      client: client2._id,
      title: 'E-Commerce Checkout & Inventory API',
      description:
        'Design RESTful API endpoints for cart, checkout, order tracking, and inventory updates in Mongoose.',
      category: 'Backend & API',
      budget: 1800,
      skills: ['Node.js', 'Express', 'MongoDB'],
      deadline: daysAgo(25),
      status: 'completed',
      selectedFreelancer: freelancer1._id,
      agreedAmount: 1750,
      completedAt: daysAgo(28),
    });

    const propCompleted2 = await Proposal.create({
      project: projCompleted2._id,
      freelancer: freelancer1._id,
      coverLetter: 'Experienced with transactional inventory logic and Express REST APIs.',
      bidAmount: 1750,
      deliveryDays: 10,
      status: 'accepted',
    });
    projCompleted2.acceptedProposal = propCompleted2._id;
    await projCompleted2.save();

    await Review.create({
      project: projCompleted2._id,
      client: client2._id,
      freelancer: freelancer1._id,
      rating: 4.8,
      comment: 'Very reliable developer. Handled edge cases cleanly.',
    });

    // 3. Completed project 3 (Marcus)
    const projCompleted3 = await Project.create({
      client: client1._id,
      title: 'Microservice Auth & Rate Limiter Gateway',
      description:
        'Implement JWT authentication, refresh tokens, and rate limiting middleware for our API gateway.',
      category: 'Backend & API',
      budget: 3000,
      skills: ['Node.js', 'Express', 'Docker'],
      deadline: daysAgo(5),
      status: 'completed',
      selectedFreelancer: freelancer2._id,
      agreedAmount: 2900,
      completedAt: daysAgo(6),
    });

    const propCompleted3 = await Proposal.create({
      project: projCompleted3._id,
      freelancer: freelancer2._id,
      coverLetter: 'I specialize in API gateways and secure JWT auth flows.',
      bidAmount: 2900,
      deliveryDays: 12,
      status: 'accepted',
    });
    projCompleted3.acceptedProposal = propCompleted3._id;
    await projCompleted3.save();

    await Review.create({
      project: projCompleted3._id,
      client: client1._id,
      freelancer: freelancer2._id,
      rating: 4.9,
      comment: 'Deep security expertise and rock-solid documentation.',
    });

    // 4. In-Progress project (Sofia)
    const projInProgress = await Project.create({
      client: client2._id,
      title: 'Design System & Component Library in React',
      description:
        'Create a reusable, accessible React component library with dark/light theme tokens and responsive layouts.',
      category: 'UI/UX & Frontend',
      budget: 1600,
      skills: ['React', 'CSS', 'Figma'],
      deadline: daysFromNow(14),
      status: 'in_progress',
      selectedFreelancer: freelancer3._id,
      agreedAmount: 1500,
    });

    const propInProgress = await Proposal.create({
      project: projInProgress._id,
      freelancer: freelancer3._id,
      coverLetter: 'I love building clean design systems in React and CSS variables.',
      bidAmount: 1500,
      deliveryDays: 12,
      status: 'accepted',
    });
    projInProgress.acceptedProposal = propInProgress._id;
    await projInProgress.save();

    // 5. Open projects for bidding
    const projOpen1 = await Project.create({
      client: client1._id,
      title: 'Real-Time Freelancer Time Tracker App',
      description:
        'Need a clean MERN stack web app where freelancers log hours against milestones and clients approve timesheets.',
      category: 'Web Development',
      budget: 2000,
      skills: ['React', 'Node.js', 'MongoDB', 'Express'],
      deadline: daysFromNow(21),
      status: 'open',
    });

    await Proposal.create({
      project: projOpen1._id,
      freelancer: freelancer2._id,
      coverLetter: 'I can build the full MERN backend and React frontend in 2 weeks.',
      bidAmount: 1850,
      deliveryDays: 14,
      status: 'pending',
    });

    await Project.create({
      client: client2._id,
      title: 'Landing Page & Interactive Pricing Calculator',
      description:
        'Responsive marketing site for a B2B SaaS product with an interactive React pricing calculator.',
      category: 'UI/UX & Frontend',
      budget: 950,
      skills: ['React', 'CSS', 'JavaScript'],
      deadline: daysFromNow(10),
      status: 'open',
    });

    await Project.create({
      client: client1._id,
      title: 'Automated Invoice PDF Generator Service',
      description:
        'Node.js service that generates branded PDF invoices from MongoDB order records and emails them.',
      category: 'Backend & API',
      budget: 1200,
      skills: ['Node.js', 'Express', 'MongoDB'],
      deadline: daysFromNow(18),
      status: 'open',
    });

    console.log('Seed completed successfully!');
    console.log('Demo Accounts (password: password123):');
    console.log(`  Admin:      ${admin.email}`);
    console.log(`  Client:     ${client1.email}`);
    console.log(`  Freelancer: ${freelancer1.email}`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
