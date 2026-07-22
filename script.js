/**
 * Result Management Portal — JavaScript
 * Handles navigation, form validation, result lookup, and dynamic display.
 */

/* ============================================================
   STUDENT DATABASE
   Each student record contains roll number, name, class,
   and subject-wise marks (score + max marks per subject).
   ============================================================ */
const studentsDatabase = [
  {
    rollNumber: '101',
    name: 'Rahul Sharma',
    class: '10th Standard',
    subjects: [
      { name: 'Mathematics', marks: 88, maxMarks: 100 },
      { name: 'Science', marks: 92, maxMarks: 100 },
      { name: 'English', marks: 78, maxMarks: 100 },
      { name: 'Hindi', marks: 85, maxMarks: 100 },
      { name: 'Social Studies', marks: 80, maxMarks: 100 }
    ]
  },
  {
    rollNumber: '102',
    name: 'Priya Patel',
    class: '10th Standard',
    subjects: [
      { name: 'Mathematics', marks: 95, maxMarks: 100 },
      { name: 'Science', marks: 97, maxMarks: 100 },
      { name: 'English', marks: 90, maxMarks: 100 },
      { name: 'Hindi', marks: 88, maxMarks: 100 },
      { name: 'Social Studies', marks: 93, maxMarks: 100 }
    ]
  },
  {
    rollNumber: '103',
    name: 'Amit Kumar',
    class: '12th Standard',
    subjects: [
      { name: 'Physics', marks: 72, maxMarks: 100 },
      { name: 'Chemistry', marks: 68, maxMarks: 100 },
      { name: 'Mathematics', marks: 55, maxMarks: 100 },
      { name: 'English', marks: 70, maxMarks: 100 },
      { name: 'Computer Science', marks: 82, maxMarks: 100 }
    ]
  },
  {
    rollNumber: '104',
    name: 'Sneha Reddy',
    class: '12th Standard',
    subjects: [
      { name: 'Physics', marks: 45, maxMarks: 100 },
      { name: 'Chemistry', marks: 38, maxMarks: 100 },
      { name: 'Mathematics', marks: 42, maxMarks: 100 },
      { name: 'English', marks: 55, maxMarks: 100 },
      { name: 'Biology', marks: 48, maxMarks: 100 }
    ]
  },
  {
    rollNumber: '105',
    name: 'Vikram Singh',
    class: '10th Standard',
    subjects: [
      { name: 'Mathematics', marks: 76, maxMarks: 100 },
      { name: 'Science', marks: 82, maxMarks: 100 },
      { name: 'English', marks: 65, maxMarks: 100 },
      { name: 'Hindi', marks: 70, maxMarks: 100 },
      { name: 'Social Studies', marks: 74, maxMarks: 100 }
    ]
  }
];

/* ============================================================
   GRADING CONFIGURATION
   Pass threshold: 40% per subject and overall >= 33%
   ============================================================ */
const PASS_PERCENTAGE = 33;
const SUBJECT_PASS_MARKS_PERCENT = 40;

/**
 * Calculate total marks, max marks, percentage, grade, and pass/fail status.
 * @param {Array} subjects - Array of subject objects with marks and maxMarks
 * @returns {Object} Computed result metrics
 */
function calculateResultMetrics(subjects) {
  const totalMarks = subjects.reduce((sum, s) => sum + s.marks, 0);
  const maxTotalMarks = subjects.reduce((sum, s) => sum + s.maxMarks, 0);
  const percentage = maxTotalMarks > 0
    ? parseFloat(((totalMarks / maxTotalMarks) * 100).toFixed(2))
    : 0;

  const grade = getGrade(percentage);

  // Fail if overall percentage is below threshold OR any subject is below 40%
  const failedSubject = subjects.some((s) => {
    const subjectPercent = (s.marks / s.maxMarks) * 100;
    return subjectPercent < SUBJECT_PASS_MARKS_PERCENT;
  });

  const status = percentage >= PASS_PERCENTAGE && !failedSubject ? 'PASS' : 'FAIL';

  return { totalMarks, maxTotalMarks, percentage, grade, status };
}

/**
 * Determine letter grade based on percentage.
 * @param {number} percentage
 * @returns {string} Grade letter
 */
function getGrade(percentage) {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 33) return 'D';
  return 'F';
}

/* ============================================================
   DOM REFERENCES
   ============================================================ */
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

// Result form elements
const resultForm = document.getElementById('resultForm');
const rollNumberInput = document.getElementById('rollNumber');
const studentNameInput = document.getElementById('studentName');

// Result display elements
const resultPlaceholder = document.getElementById('resultPlaceholder');
const resultNotFound = document.getElementById('resultNotFound');
const resultCard = document.getElementById('resultCard');

// Contact form elements
const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');

/* ============================================================
   NAVIGATION — Tab switching without page reload
   ============================================================ */

/**
 * Switch to a specific tab/section by ID.
 * @param {string} tabId - The section ID to activate
 */
function switchTab(tabId) {
  // Update active section
  sections.forEach((section) => {
    section.classList.toggle('active-section', section.id === tabId);
  });

  // Update active nav link
  navLinks.forEach((link) => {
    const linkTab = link.getAttribute('data-tab') || link.getAttribute('href')?.slice(1);
    link.classList.toggle('active', linkTab === tabId);
  });

  // Close mobile menu
  navMenu.classList.remove('active');
  navToggle.classList.remove('active');

  // Scroll to top of content
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Attach click handlers to all navigation links
navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const tabId = link.getAttribute('data-tab') || link.getAttribute('href')?.slice(1);
    if (tabId) switchTab(tabId);
  });
});

// Mobile menu toggle
navToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
  navToggle.classList.toggle('active');
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

/* ============================================================
   FORM VALIDATION UTILITIES
   ============================================================ */

/**
 * Display an error message for a form field.
 * @param {string} fieldId - Input element ID
 * @param {string} errorId - Error span element ID
 * @param {string} message - Error message text
 */
function showError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(errorId);
  if (field) field.classList.add('error');
  if (errorEl) errorEl.textContent = message;
}

/**
 * Clear error state for a form field.
 * @param {string} fieldId - Input element ID
 * @param {string} errorId - Error span element ID
 */
function clearError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(errorId);
  if (field) field.classList.remove('error');
  if (errorEl) errorEl.textContent = '';
}

/**
 * Validate that a field is not empty.
 * @param {string} value - Field value
 * @param {string} fieldName - Display name for error message
 * @returns {string|null} Error message or null if valid
 */
function validateRequired(value, fieldName) {
  const trimmed = value.trim();
  if (!trimmed) return `${fieldName} is required.`;
  return null;
}

/**
 * Validate email format.
 * @param {string} email - Email address
 * @returns {string|null} Error message or null if valid
 */
function validateEmail(email) {
  const trimmed = email.trim();
  if (!trimmed) return 'Email is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

/**
 * Validate minimum message length.
 * @param {string} message - Message text
 * @param {number} minLength - Minimum character count
 * @returns {string|null} Error message or null if valid
 */
function validateMinLength(message, minLength) {
  const trimmed = message.trim();
  if (!trimmed) return 'Message is required.';
  if (trimmed.length < minLength) return `Message must be at least ${minLength} characters.`;
  return null;
}

/* ============================================================
   STUDENT RESULT — Search & Display
   ============================================================ */

/**
 * Search for a student by roll number and name (case-insensitive).
 * @param {string} rollNumber
 * @param {string} studentName
 * @returns {Object|null} Matching student record or null
 */
function findStudent(rollNumber, studentName) {
  const normalizedRoll = rollNumber.trim().toLowerCase();
  const normalizedName = studentName.trim().toLowerCase();

  return studentsDatabase.find(
    (student) =>
      student.rollNumber.toLowerCase() === normalizedRoll &&
      student.name.toLowerCase() === normalizedName
  ) || null;
}

/**
 * Render the result card with student data and computed metrics.
 * @param {Object} student - Student record from database
 */
function displayResult(student) {
  const metrics = calculateResultMetrics(student.subjects);

  // Hide placeholder and not-found, show result card
  resultPlaceholder.classList.add('hidden');
  resultNotFound.classList.add('hidden');
  resultCard.classList.remove('hidden');

  // Re-trigger animation by removing and re-adding the element class
  resultCard.style.animation = 'none';
  resultCard.offsetHeight; // Force reflow
  resultCard.style.animation = '';

  // Populate student info
  document.getElementById('displayName').textContent = student.name;
  document.getElementById('displayRoll').textContent = student.rollNumber;
  document.getElementById('displayClass').textContent = student.class;

  // Populate marks table
  const tableBody = document.getElementById('marksTableBody');
  tableBody.innerHTML = student.subjects
    .map(
      (subject) => `
        <tr>
          <td>${subject.name}</td>
          <td>${subject.marks}</td>
          <td>${subject.maxMarks}</td>
        </tr>
      `
    )
    .join('');

  // Populate summary
  document.getElementById('displayTotal').textContent =
    `${metrics.totalMarks} / ${metrics.maxTotalMarks}`;
  document.getElementById('displayPercentage').textContent = `${metrics.percentage}%`;
  document.getElementById('displayGrade').textContent = metrics.grade;
  document.getElementById('displayStatus').textContent = metrics.status;

  // Update pass/fail badge styling
  const statusBadge = document.getElementById('resultStatusBadge');
  const statusText = document.getElementById('resultStatusText');
  const summaryStatus = document.getElementById('summaryStatus');

  statusBadge.className = `result-badge ${metrics.status === 'PASS' ? 'pass' : 'fail'}`;
  statusText.textContent = metrics.status;
  statusBadge.querySelector('i').className =
    metrics.status === 'PASS' ? 'fas fa-check-circle' : 'fas fa-times-circle';

  summaryStatus.className = `summary-item ${
    metrics.status === 'PASS' ? 'pass-status' : 'fail-status'
  }`;
}

/**
 * Show "Result Not Found" message.
 */
function showNotFound() {
  resultPlaceholder.classList.add('hidden');
  resultCard.classList.add('hidden');
  resultNotFound.classList.remove('hidden');
}

/**
 * Validate and process the student result form submission.
 */
function handleResultFormSubmit(e) {
  e.preventDefault();

  let isValid = true;

  // Validate roll number
  const rollError = validateRequired(rollNumberInput.value, 'Roll Number');
  if (rollError) {
    showError('rollNumber', 'rollNumberError', rollError);
    isValid = false;
  } else {
    clearError('rollNumber', 'rollNumberError');
  }

  // Validate student name
  const nameError = validateRequired(studentNameInput.value, 'Student Name');
  if (nameError) {
    showError('studentName', 'studentNameError', nameError);
    isValid = false;
  } else if (studentNameInput.value.trim().length < 2) {
    showError('studentName', 'studentNameError', 'Name must be at least 2 characters.');
    isValid = false;
  } else {
    clearError('studentName', 'studentNameError');
  }

  if (!isValid) return;

  // Search for student in database
  const student = findStudent(rollNumberInput.value, studentNameInput.value);

  // Switch to Search Result tab
  switchTab('search-result');

  if (student) {
    displayResult(student);
  } else {
    showNotFound();
  }
}

resultForm.addEventListener('submit', handleResultFormSubmit);

// Clear errors on input
rollNumberInput.addEventListener('input', () => clearError('rollNumber', 'rollNumberError'));
studentNameInput.addEventListener('input', () => clearError('studentName', 'studentNameError'));

/* ============================================================
   CONTACT FORM — Validation & Submission
   ============================================================ */

/**
 * Validate and process the contact form submission.
 */
function handleContactFormSubmit(e) {
  e.preventDefault();

  let isValid = true;

  const nameValue = document.getElementById('contactName').value;
  const emailValue = document.getElementById('contactEmail').value;
  const messageValue = document.getElementById('contactMessage').value;

  // Validate name
  const nameError = validateRequired(nameValue, 'Name');
  if (nameError) {
    showError('contactName', 'contactNameError', nameError);
    isValid = false;
  } else if (nameValue.trim().length < 2) {
    showError('contactName', 'contactNameError', 'Name must be at least 2 characters.');
    isValid = false;
  } else {
    clearError('contactName', 'contactNameError');
  }

  // Validate email
  const emailError = validateEmail(emailValue);
  if (emailError) {
    showError('contactEmail', 'contactEmailError', emailError);
    isValid = false;
  } else {
    clearError('contactEmail', 'contactEmailError');
  }

  // Validate message
  const messageError = validateMinLength(messageValue, 10);
  if (messageError) {
    showError('contactMessage', 'contactMessageError', messageError);
    isValid = false;
  } else {
    clearError('contactMessage', 'contactMessageError');
  }

  if (!isValid) return;

  // Simulate successful submission
  contactForm.classList.add('hidden');
  contactSuccess.classList.remove('hidden');

  // Reset form after delay
  setTimeout(() => {
    contactForm.reset();
    contactForm.classList.remove('hidden');
    contactSuccess.classList.add('hidden');
  }, 4000);
}

contactForm.addEventListener('submit', handleContactFormSubmit);

// Clear contact form errors on input
['contactName', 'contactEmail', 'contactMessage'].forEach((fieldId) => {
  const field = document.getElementById(fieldId);
  if (field) {
    field.addEventListener('input', () => {
      clearError(fieldId, `${fieldId}Error`);
    });
  }
});

/* ============================================================
   NEWSLETTER FORM — Basic email validation
   ============================================================ */
const newsletterForm = document.getElementById('newsletterForm');

if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const emailError = validateEmail(emailInput.value);

    if (emailError) {
      emailInput.style.borderColor = 'var(--danger)';
      return;
    }

    emailInput.style.borderColor = 'var(--success)';
    emailInput.value = '';
    setTimeout(() => {
      emailInput.style.borderColor = '';
    }, 2000);
  });
}

/* ============================================================
   INITIALIZATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Ensure home tab is active on load
  switchTab('home');
});
