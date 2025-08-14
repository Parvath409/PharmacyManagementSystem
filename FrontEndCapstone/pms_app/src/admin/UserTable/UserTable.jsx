import React, { useState, useEffect } from 'react';
import './UserTable.css';

const UserTable = ({ onEdit, onDelete, onAdd }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = 'http://localhost:9090/Admin-Mirco-Service/admin';

  // Fetch employees data
  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/employees`);
      if (!response.ok) throw new Error(`Error: ${response.status} ${response.statusText}`);
      const data = await response.json();
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete employee
  const handleDelete = async (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/employee/${employeeId}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`Error: ${response.status} ${response.statusText}`);
        await fetchEmployees();
        alert('Employee deleted successfully!');
      } catch (err) {
        alert(`Failed to delete employee: ${err.message}`);
      }
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await fetchEmployees();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getStatusClass = (status) => {
    const isActive = status === true || status === 'Active' || status === 'active';
    return `status-badge ${isActive ? 'status-active' : 'status-inactive'}`;
  };

  const getRoleClass = (role) => {
    const roleMap = {
      Admin: 'role-admin',
      Manager: 'role-manager',
      User: 'role-user',
      ADMIN: 'role-admin',
      MANAGER: 'role-manager',
      USER: 'role-user',
    };
    return `status-badge ${roleMap[role] || 'role-user'}`;
  };

  const formatStatus = (status) => {
    if (status === true || status === 'Active' || status === 'active') return 'Active';
    return 'Inactive';
  };

  if (loading) {
    return (
      <div className="user-section">
        <div className="section-header">
          <h2 className="section-title">Employee List</h2>
          <button className="btn-add" onClick={onAdd}>
            + Add Employee
          </button>
        </div>
        <div className="empty-state">
          <p>Loading employees...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-section">
        <div className="section-header">
          <h2 className="section-title">Employee List</h2>
          <button className="btn-add" onClick={onAdd}>
            + Add Employee
          </button>
        </div>
        <div className="empty-state" style={{ color: '#e74c3c' }}>
          Error loading data: {error}
          <button className="btn-primary" onClick={() => window.location.reload()} style={{ marginTop: '10px' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-section">
      <div className="section-header">
        <h2 className="section-title">Employee List ({employees.length})</h2>
        <button className="btn-add" onClick={onAdd}>
          + Add Employee
        </button>
      </div>
      <div className="user-table-container">
        {employees.length === 0 ? (
          <div className="empty-state">
            <p>No employees found.</p>
          </div>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                
                <th className="table-header">Employee ID</th>
                <th className="table-header">First Name</th>
                <th className="table-header">Last Name</th>
                <th className="table-header">Email</th>
                <th className="table-header">Role</th>
                {/* <th className="table-header">Status</th> */}
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id || employee.employeeId} className="table-row">
                  {/* <td className="table-cell">{employee.id}</td> */}
                  <td className="table-cell">{employee.employeeId}</td>
                  <td className="table-cell">
                    {/* {employee.firstName && employee.lastName
                      ? `${employee.firstName} ${employee.lastName}`
                      : employee.name || 'N/A'} */}
                      {employee.firstname}
                  </td>
                  <td className="table-cell">
                    {/* {employee.firstName && employee.lastName
                      ? `${employee.firstName} ${employee.lastName}`
                      : employee.name || 'N/A'} */}
                      {employee.lastname}
                  </td>
                  <td className="table-cell">{employee.email}</td>
                  <td className="table-cell">
                    <span className={getRoleClass(employee.role || employee.roleName)}>
                      {employee.role || employee.roleName || 'User'}
                    </span>
                  </td>
                  {/* <td className="table-cell">
                    <span className={getStatusClass(employee.status || employee.active)}>
                      {formatStatus(employee.status || employee.active)}
                    </span>
                  </td> */}
                  <td className="table-cell">
                    <div className="action-buttons">
                      <button className="btn-edit" onClick={() => onEdit(employee.employeeId || employee.id)}>
                        Edit
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(employee.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UserTable;
