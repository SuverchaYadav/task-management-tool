import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTeams, useCreateTeam, useJoinTeam, useRemoveMember } from '../hooks/useTeams';
import { useAuthStore } from '../store/authStore';

const createTeamSchema = z.object({
  name: z.string().min(1, 'Team name is required').max(50, 'Team name too long'),
  description: z.string().max(200, 'Description too long').optional(),
});

const joinTeamSchema = z.object({
  inviteCode: z.string().min(1, 'Invite code is required'),
});

type CreateTeamForm = z.infer<typeof createTeamSchema>;
type JoinTeamForm = z.infer<typeof joinTeamSchema>;

export default function TeamManagement() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'create' | 'join'>('overview');
  
  const { data: teams = [], isLoading } = useTeams();
  const createTeam = useCreateTeam();
  const joinTeam = useJoinTeam();
  const removeMember = useRemoveMember();

  const {
    register: registerCreate,
    handleSubmit: handleCreateSubmit,
    formState: { errors: createErrors },
    reset: resetCreate,
  } = useForm<CreateTeamForm>({
    resolver: zodResolver(createTeamSchema),
  });

  const {
    register: registerJoin,
    handleSubmit: handleJoinSubmit,
    formState: { errors: joinErrors },
    reset: resetJoin,
  } = useForm<JoinTeamForm>({
    resolver: zodResolver(joinTeamSchema),
  });

  const handleCreateTeam = async (data: CreateTeamForm) => {
    try {
      await createTeam.mutateAsync(data);
      resetCreate();
      setActiveTab('overview');
    } catch (error) {
      console.error('Failed to create team:', error);
    }
  };

  const handleJoinTeam = async (data: JoinTeamForm) => {
    try {
      await joinTeam.mutateAsync(data.inviteCode);
      resetJoin();
      setActiveTab('overview');
    } catch (error) {
      console.error('Failed to join team:', error);
    }
  };

  const handleRemoveMember = async (teamId: string, userId: string) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        await removeMember.mutateAsync({ teamId, userId });
      } catch (error) {
        console.error('Failed to remove member:', error);
      }
    }
  };

  const copyInviteCode = (inviteCode: string) => {
    navigator.clipboard.writeText(inviteCode);
    // You could add a toast notification here
  };

  const isTeamAdmin = (team: any) => {
    return team.owner._id === user?._id || 
           team.members.some((m: any) => m.user._id === user?._id && m.role === 'admin');
  };

  if (isLoading) {
    return (
      <div className="card p-8">
        <div className="flex justify-center">
          <div className="flex items-center space-x-2">
            <svg
              className="animate-spin h-6 w-6 text-primary-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="text-gray-600">Loading teams...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('create')}
            className="btn btn-primary"
          >
            Create Team
          </button>
          <button
            onClick={() => setActiveTab('join')}
            className="btn btn-secondary"
          >
            Join Team
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            My Teams ({teams.length})
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'create'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Create Team
          </button>
          <button
            onClick={() => setActiveTab('join')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'join'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Join Team
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div>
          {teams.length === 0 ? (
            <div className="card p-8">
              <div className="text-center text-gray-500">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400 mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No teams yet</h3>
                <p className="text-gray-500 mb-4">
                  Create a new team or join an existing one to get started.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => setActiveTab('create')}
                    className="btn btn-primary"
                  >
                    Create Team
                  </button>
                  <button
                    onClick={() => setActiveTab('join')}
                    className="btn btn-secondary"
                  >
                    Join Team
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6">
              {teams.map((team) => (
                <div key={team._id} className="card p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{team.name}</h3>
                      {team.description && (
                        <p className="text-gray-600 mt-1">{team.description}</p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        team.owner._id === user?._id ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {team.owner._id === user?._id ? 'Owner' : 'Member'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Members */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">
                        Members ({team.members.length + 1})
                      </h4>
                      <div className="space-y-2">
                        {/* Owner */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-xs font-semibold text-blue-800">
                                {team.owner.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="text-sm text-gray-900">{team.owner.name}</span>
                            <span className="text-xs text-gray-500">(Owner)</span>
                          </div>
                        </div>
                        
                        {/* Members */}
                        {team.members.map((member) => (
                          <div key={member.user._id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                                <span className="text-xs font-semibold text-gray-800">
                                  {member.user.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span className="text-sm text-gray-900">{member.user.name}</span>
                              <span className="text-xs text-gray-500">({member.role})</span>
                            </div>
                            {isTeamAdmin(team) && member.user._id !== user?._id && (
                              <button
                                onClick={() => handleRemoveMember(team._id, member.user._id)}
                                className="text-red-600 hover:text-red-800 text-xs"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Invite Code */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Invite Code</h4>
                      <div className="flex items-center space-x-2">
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                          {team.inviteCode}
                        </code>
                        <button
                          onClick={() => copyInviteCode(team.inviteCode)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                          title="Copy invite code"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Share this code with others to invite them to the team.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'create' && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Team</h2>
          <form onSubmit={handleCreateSubmit(handleCreateTeam)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Team Name *
              </label>
              <input
                {...registerCreate('name')}
                className="input"
                placeholder="Enter team name"
              />
              {createErrors.name && (
                <p className="mt-1 text-sm text-red-600">{createErrors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                {...registerCreate('description')}
                className="input"
                rows={3}
                placeholder="Enter team description (optional)"
                style={{ resize: 'vertical', height: 'auto' }}
              />
              {createErrors.description && (
                <p className="mt-1 text-sm text-red-600">{createErrors.description.message}</p>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={createTeam.isPending}
              >
                {createTeam.isPending ? 'Creating...' : 'Create Team'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'join' && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Join Existing Team</h2>
          <form onSubmit={handleJoinSubmit(handleJoinTeam)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Invite Code *
              </label>
              <input
                {...registerJoin('inviteCode')}
                className="input"
                placeholder="Enter team invite code"
              />
              {joinErrors.inviteCode && (
                <p className="mt-1 text-sm text-red-600">{joinErrors.inviteCode.message}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Ask your team admin for the invite code to join their team.
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={joinTeam.isPending}
              >
                {joinTeam.isPending ? 'Joining...' : 'Join Team'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
