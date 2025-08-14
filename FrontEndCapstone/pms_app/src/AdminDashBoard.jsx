import React, { useState } from 'react';
import Sidebar from './admin/Sidebar/Sidebar';
import Header from './admin/Header/Header';
import UserTable from './admin/UserTable/UserTable';
import AddEmployeeModal from './admin/UserTable/AddEmployee';
import AddRoleModal from './admin/UserTable/AddRole' // import AddRoleModal

// ... (imports and styles)

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [showAddModal, setShowAddModal] = useState(false);       // For Add Employee
  const [showAddRoleModal, setShowAddRoleModal] = useState(false); // For Add Role

  const handleAddUser = () => setShowAddModal(true);
  const handleAddRole = () => setShowAddRoleModal(true);

  const handleEdit = (employeeId) => alert(`Edit employee with ID: ${employeeId}`);

  const handleDelete = (employeeId) => console.log(`Delete employee with ID: ${employeeId}`);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'users': return 'Employee Management';
      case 'roles': return 'Role Management';
      default: return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'users':
        return <UserTable onEdit={handleEdit} onDelete={handleDelete} onAdd={handleAddUser} />;
      case 'roles':
        return <RoleManagement onAddRole={handleAddRole} />;
      case 'logout':
        return (
          <div className="user-section">
            <div className="section-header">
              <h2 className="section-title">Logout</h2>
            </div>
            <div className="empty-state">
              <p>You have been logged out successfully.</p>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <Header title={getPageTitle()} />
      <main className="content-area">{renderContent()}</main>

      {/* Add Employee Modal */}
      {showAddModal && (
        <AddEmployeeModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            window.location.reload();
          }}
        />
      )}

      {/* Add Role Modal */}
      {showAddRoleModal && (
        <AddRoleModal
          onClose={() => setShowAddRoleModal(false)}
          onSuccess={() => {
            setShowAddRoleModal(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
};

// Update RoleManagement component to accept onAddRole prop and call from + Add Role button
const RoleManagement = ({ onAddRole }) => {
  const [roles, setRoles] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const API_BASE_URL = 'http://localhost:9090/Admin-Mirco-Service/admin';

  React.useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles`);
      if (!response.ok) throw new Error(`Error: ${response.status} ${response.statusText}`);
      const data = await response.json();
      setRoles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (window.confirm('Are you sure you want to delete this role?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/roles/${roleId}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`Error: ${response.status} ${response.statusText}`);
        await fetchRoles();
        alert('Role deleted successfully!');
      } catch (err) {
        alert(`Failed to delete role: ${err.message}`);
      }
    }
  };

  const handleAddRoleClick = () => {
    if (onAddRole) onAddRole();
  };

  if (loading) {
    return (
      <div className="user-section">
        <div className="section-header">
          <h2 className="section-title">Role Management</h2>
          <button className="btn-add" onClick={handleAddRoleClick}>+ Add Role</button>
        </div>
        <div className="empty-state"><p>Loading roles...</p></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-section">
        <div className="section-header">
          <h2 className="section-title">Role Management</h2>
          <button className="btn-add" onClick={handleAddRoleClick}>+ Add Role</button>
        </div>
        <div className="empty-state" style={{ color: '#e74c3c' }}>Error loading roles: {error}</div>
      </div>
    );
  }

  return (
    <div className="user-section">
      <div className="section-header">
        <h2 className="section-title">Role Management ({roles.length})</h2>
        <button className="btn-add" onClick={handleAddRoleClick}>+ Add Role</button>
      </div>
      <div className="user-table-container">
        {roles.length === 0 ? (
          <div className="empty-state"><p>No roles found.</p></div>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                
                <th className="table-header">Role Name</th>
                <th className="table-header">Description</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(role => (
                <tr key={role.id} className="table-row">
                  {/* <td className="table-cell">{role.id}</td> */}
                  <td className="table-cell">{role.roleName || role.name}</td>
                  <td className="table-cell">{role.description || 'N/A'}</td>
                  <td className="table-cell">
                    <div className="action-buttons">
                      <button className="btn-edit" onClick={() => alert(`Edit role: ${role.roleName || role.name}`)}>Edit</button>
                      <button className="btn-delete" onClick={() => handleDeleteRole(role.id)}>Delete</button>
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

export default AdminDashboard;
