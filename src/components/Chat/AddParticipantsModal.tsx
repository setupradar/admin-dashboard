import React, { useState, useEffect } from 'react';
import { X, Users, Search, Check, UserPlus } from 'lucide-react';
import type { User } from '../../types/chat.types';

interface AddParticipantsModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableUsers: User[];
  existingParticipants: string[];
  onAddParticipants: (participantIds: string[]) => Promise<void>;
}

const AddParticipantsModal: React.FC<AddParticipantsModalProps> = ({
  isOpen,
  onClose,
  availableUsers,
  existingParticipants,
  onAddParticipants,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    
    // Filter out users who are already participants
    const filtered = availableUsers.filter(
      user => !existingParticipants.includes(user.id)
    );
    
    if (!searchQuery.trim()) {
      setFilteredUsers(filtered);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredUsers(
        filtered.filter(user => {
          const fullName = user.fullName?.toLowerCase() || '';
          const email = user.email?.toLowerCase() || '';
          const role = user.role?.toLowerCase() || '';
          const companyName = user.companyName?.toLowerCase() || '';
          
          return fullName.includes(query) ||
                 email.includes(query) ||
                 role.includes(query) ||
                 companyName.includes(query);
        })
      );
    }
  }, [searchQuery, isOpen]); // Fixed: Only depend on searchQuery and isOpen

  const toggleUser = (user: User) => {
    if (selectedUsers.some(u => u.id === user.id)) {
      setSelectedUsers(prev => prev.filter(u => u.id !== user.id));
    } else {
      setSelectedUsers(prev => [...prev, user]);
    }
  };

  const handleAddParticipants = async () => {
    if (selectedUsers.length === 0) {
      alert('Please select at least one user to add');
      return;
    }

    try {
      setLoading(true);
      await onAddParticipants(selectedUsers.map(u => u.id));
      handleClose();
    } catch (error) {
      console.error('Failed to add participants:', error);
      alert('Failed to add participants. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSearchQuery('');
    setSelectedUsers([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Add Participants</h3>
            <p className="text-sm text-gray-500 mt-1">
              Select users to add to the group
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected users preview */}
        {selectedUsers.length > 0 && (
          <div className="p-4 border-b">
            <div className="flex flex-wrap gap-2">
              {selectedUsers.map(user => (
                <div
                  key={user.id}
                  className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-full"
                >
                  <img
                    src={user.avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIGZpbGw9IiNlNWU3ZWIiLz48dGV4dCB4PSIxMiIgeT0iMTQiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzZiNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+4p2kPC90ZXh0Pjwvc3ZnPg=='}
                    alt={user.fullName}
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-sm font-medium">{user.fullName}</span>
                  <button
                    onClick={() => toggleUser(user)}
                    className="hover:bg-green-100 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="space-y-2">
            {filteredUsers.map(user => {
              const isSelected = selectedUsers.some(u => u.id === user.id);
              return (
                <div
                  key={user.id}
                  onClick={() => toggleUser(user)}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
                >
                  <div className="relative">
                    <img
                      src={user.avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIGZpbGw9IiNlNWU3ZWIiLz48dGV4dCB4PSIyMCIgeT0iMjIiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzZiNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+4p2kPC90ZXh0Pjwvc3ZnPg=='}
                      alt={user.fullName}
                      className="w-10 h-10 rounded-full"
                    />
                    {user.isOnline && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border border-white rounded-full" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{user.fullName}</p>
                    <p className="text-xs text-gray-500">
                      {user.role} • {user.companyName || 'No company'}
                    </p>
                  </div>
                  <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                    isSelected ? 'bg-green-500 border-green-500' : 'border-gray-300'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </div>
              );
            })}

            {filteredUsers.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No users available to add</p>
                {searchQuery ? (
                  <p className="text-sm mt-1">Try a different search term</p>
                ) : (
                  <p className="text-sm mt-1">All users are already in the group</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <span className="font-medium">{selectedUsers.length} users selected</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddParticipants}
                disabled={selectedUsers.length === 0 || loading}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                {loading ? 'Adding...' : `Add Participants (${selectedUsers.length})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddParticipantsModal;




// // src/components/Chat/AddParticipantsModal.tsx
// import React, { useState, useEffect } from 'react';
// import { X, Users, Search, Check, UserPlus } from 'lucide-react';
// import type { User } from '../../types/chat.types';

// interface AddParticipantsModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   availableUsers: User[];
//   existingParticipants: string[];
//   onAddParticipants: (participantIds: string[]) => Promise<void>;
// }

// const AddParticipantsModal: React.FC<AddParticipantsModalProps> = ({
//   isOpen,
//   onClose,
//   availableUsers,
//   existingParticipants,
//   onAddParticipants,
// }) => {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [filteredUsers, setFilteredUsers] = useState<User[]>(availableUsers);

//   useEffect(() => {
//     if (!isOpen) return;
    
//     // Filter out users who are already participants
//     const filtered = availableUsers.filter(
//       user => !existingParticipants.includes(user.id)
//     );
    
//     if (!searchQuery.trim()) {
//       setFilteredUsers(filtered);
//     } else {
//       const query = searchQuery.toLowerCase();
//       setFilteredUsers(
//         filtered.filter(user => {
//           const fullName = user.fullName?.toLowerCase() || '';
//           const email = user.email?.toLowerCase() || '';
//           const role = user.role?.toLowerCase() || '';
//           const companyName = user.companyName?.toLowerCase() || '';
          
//           return fullName.includes(query) ||
//                  email.includes(query) ||
//                  role.includes(query) ||
//                  companyName.includes(query);
//         })
//       );
//     }
//   }, [searchQuery, isOpen]);

//   const toggleUser = (user: User) => {
//     if (selectedUsers.some(u => u.id === user.id)) {
//       setSelectedUsers(prev => prev.filter(u => u.id !== user.id));
//     } else {
//       setSelectedUsers(prev => [...prev, user]);
//     }
//   };

//   const handleAddParticipants = async () => {
//     if (selectedUsers.length === 0) {
//       alert('Please select at least one user to add');
//       return;
//     }

//     try {
//       setLoading(true);
//       await onAddParticipants(selectedUsers.map(u => u.id));
//       handleClose();
//     } catch (error) {
//       console.error('Failed to add participants:', error);
//       alert('Failed to add participants. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleClose = () => {
//     setSearchQuery('');
//     setSelectedUsers([]);
//     onClose();
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
//         {/* Header */}
//         <div className="flex items-center justify-between p-6 border-b">
//           <div>
//             <h3 className="text-xl font-semibold text-gray-900">Add Participants</h3>
//             <p className="text-sm text-gray-500 mt-1">
//               Select users to add to the group
//             </p>
//           </div>
//           <button
//             onClick={handleClose}
//             className="p-2 hover:bg-gray-100 rounded-full"
//           >
//             <X className="w-5 h-5" />
//           </button>
//         </div>

//         {/* Selected users preview */}
//         {selectedUsers.length > 0 && (
//           <div className="p-4 border-b">
//             <div className="flex flex-wrap gap-2">
//               {selectedUsers.map(user => (
//                 <div
//                   key={user.id}
//                   className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-full"
//                 >
//                   <img
//                     src={user.avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIGZpbGw9IiNlNWU3ZWIiLz48dGV4dCB4PSIxMiIgeT0iMTQiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzZiNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+4p2kPC90ZXh0Pjwvc3ZnPg=='}
//                     alt={user.fullName}
//                     className="w-6 h-6 rounded-full"
//                   />
//                   <span className="text-sm font-medium">{user.fullName}</span>
//                   <button
//                     onClick={() => toggleUser(user)}
//                     className="hover:bg-green-100 rounded-full p-0.5"
//                   >
//                     <X className="w-3 h-3" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {/* Content */}
//         <div className="flex-1 overflow-y-auto p-6">
//           <div className="relative mb-4">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search users by name, email, or role..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
//             />
//           </div>

//           <div className="space-y-2">
//             {filteredUsers.map(user => {
//               const isSelected = selectedUsers.some(u => u.id === user.id);
//               return (
//                 <div
//                   key={user.id}
//                   onClick={() => toggleUser(user)}
//                   className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
//                 >
//                   <div className="relative">
//                     <img
//                       src={user.avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIGZpbGw9IiNlNWU3ZWIiLz48dGV4dCB4PSIyMCIgeT0iMjIiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzZiNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+4p2kPC90ZXh0Pjwvc3ZnPg=='}
//                       alt={user.fullName}
//                       className="w-10 h-10 rounded-full"
//                     />
//                     {user.isOnline && (
//                       <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border border-white rounded-full" />
//                     )}
//                   </div>
//                   <div className="flex-1">
//                     <p className="font-medium text-sm">{user.fullName}</p>
//                     <p className="text-xs text-gray-500">
//                       {user.role} • {user.companyName || 'No company'}
//                     </p>
//                   </div>
//                   <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
//                     isSelected ? 'bg-green-500 border-green-500' : 'border-gray-300'
//                   }`}>
//                     {isSelected && <Check className="w-3 h-3 text-white" />}
//                   </div>
//                 </div>
//               );
//             })}

//             {filteredUsers.length === 0 && (
//               <div className="text-center py-8 text-gray-500">
//                 <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
//                 <p>No users available to add</p>
//                 {searchQuery ? (
//                   <p className="text-sm mt-1">Try a different search term</p>
//                 ) : (
//                   <p className="text-sm mt-1">All users are already in the group</p>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="p-6 border-t">
//           <div className="flex items-center justify-between">
//             <div className="text-sm text-gray-600">
//               <span className="font-medium">{selectedUsers.length} users selected</span>
//             </div>
//             <div className="flex gap-3">
//               <button
//                 onClick={handleClose}
//                 className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleAddParticipants}
//                 disabled={selectedUsers.length === 0 || loading}
//                 className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
//               >
//                 <UserPlus className="w-4 h-4" />
//                 {loading ? 'Adding...' : `Add Participants (${selectedUsers.length})`}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AddParticipantsModal;