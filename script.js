let students = JSON.parse(localStorage.getItem('students')) || [];
let editId = null; // Edit ke liye

// Toast Function
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Login Function
function login() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const error = document.getElementById('error');
    
    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboardPage').style.display = 'flex';
        loadDashboard();
        showToast('Login successful! Welcome Admin');
    } else {
        error.textContent = 'Invalid username or password';
        setTimeout(() => error.textContent = '', 3000);
    }
}

// Logout Function
function logout() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('dashboardPage').style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// Add/Update Student
function addStudent() {
    const name = document.getElementById('studentName').value.trim();
    const marks = parseInt(document.getElementById('studentMarks').value);
    const email = document.getElementById('studentEmail').value.trim();
    
    if (!name || isNaN(marks) || !email) {
        showToast('Please fill all fields correctly', 'error');
        return;
    }
    
    if (marks < 0 || marks > 100) {
        showToast('Marks must be between 0-100', 'error');
        return;
    }
    
    if (editId) {
        // Update Mode
        students = students.map(s => {
            if (s.id === editId) {
                return { ...s, name, email, marks, grade: calculateGrade(marks) };
            }
            return s;
        });
        showToast('Student updated successfully!');
        editId = null;
        document.querySelector('.btn-primary').innerHTML = '<i class="fas fa-plus"></i> Add Student';
    } else {
        // Add Mode
        const student = {
            id: Date.now(),
            name: name,
            email: email,
            marks: marks,
            grade: calculateGrade(marks)
        };
        students.push(student);
        showToast('Student added successfully!');
    }
    
    saveToLocalStorage();
    clearForm();
    loadDashboard();
}

// Edit Student
function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    document.getElementById('studentName').value = student.name;
    document.getElementById('studentMarks').value = student.marks;
    document.getElementById('studentEmail').value = student.email;
    
    editId = id;
    document.querySelector('.btn-primary').innerHTML = '<i class="fas fa-save"></i> Update Student';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Editing mode: Update details and click Update');
}

// Calculate Grade
function calculateGrade(marks) {
    if (marks >= 90) return 'A';
    if (marks >= 75) return 'B';
    if (marks >= 60) return 'C';
    return 'F';
}

// Delete Student
function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== id);
        saveToLocalStorage();
        loadDashboard();
        showToast('Student deleted successfully', 'error');
    }
}

// Search Student
function searchStudent() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filtered = students.filter(s => 
        s.name.toLowerCase().includes(searchTerm) || 
        s.email.toLowerCase().includes(searchTerm)
    );
    renderTable(filtered);
}

// Load Dashboard
function loadDashboard() {
    renderTable(students);
    updateStats();
}

// Render Table - Edit button added
function renderTable(data) {
    const tbody = document.getElementById('studentTableBody');
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr class="no-data"><td colspan="6">No students found</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(s => `
        <tr>
            <td>#${s.id}</td>
            <td>${s.name}</td>
            <td>${s.email}</td>
            <td>${s.marks}%</td>
            <td><span class="grade grade-${s.grade}">${s.grade}</span></td>
            <td>
                <button class="btn-action btn-edit" onclick="editStudent(${s.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action btn-delete" onclick="deleteStudent(${s.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Update Stats
function updateStats() {
    document.getElementById('totalStudents').textContent = students.length;
    
    if (students.length > 0) {
        const avg = students.reduce((sum, s) => sum + s.marks, 0) / students.length;
        document.getElementById('avgMarks').textContent = avg.toFixed(1) + '%';
        
        const topStudent = students.reduce((max, s) => s.marks > max.marks ? s : max);
        document.getElementById('topScorer').textContent = topStudent.name;
    } else {
        document.getElementById('avgMarks').textContent = '0%';
        document.getElementById('topScorer').textContent = 'N/A';
    }
}

// Save to LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

// Clear Form
function clearForm() {
    document.getElementById('studentName').value = '';
    document.getElementById('studentMarks').value = '';
    document.getElementById('studentEmail').value = '';
}

// Enter key login
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && document.getElementById('loginPage').style.display !== 'none') {
        login();
    }
});

// Load on start
window.onload = () => {
    if (students.length > 0) loadDashboard();
};