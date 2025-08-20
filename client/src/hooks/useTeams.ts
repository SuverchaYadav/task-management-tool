import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { Team, ApiResponse } from '../types';

// Get user's teams
export const useTeams = () => {
  return useQuery({
    queryKey: ['teams'],
    queryFn: async (): Promise<Team[]> => {
      const response = await api.get<ApiResponse<Team[]>>('/teams');
      return response.data.data;
    },
  });
};

// Get single team
export const useTeam = (teamId: string) => {
  return useQuery({
    queryKey: ['team', teamId],
    queryFn: async (): Promise<Team> => {
      const response = await api.get<ApiResponse<Team>>(`/teams/${teamId}`);
      return response.data.data;
    },
    enabled: !!teamId,
  });
};

// Create team
export const useCreateTeam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (teamData: { name: string; description?: string }): Promise<Team> => {
      const response = await api.post<ApiResponse<Team>>('/teams', teamData);
      return response.data.data;
    },
    onSuccess: (newTeam) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.setQueryData(['team', newTeam._id], newTeam);
    },
  });
};

// Update team
export const useUpdateTeam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ teamId, updates }: { teamId: string; updates: Partial<{ name: string; description: string }> }): Promise<Team> => {
      const response = await api.put<ApiResponse<Team>>(`/teams/${teamId}`, updates);
      return response.data.data;
    },
    onSuccess: (updatedTeam) => {
      queryClient.setQueryData(['team', updatedTeam._id], updatedTeam);
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
};

// Join team by invite code
export const useJoinTeam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteCode: string): Promise<Team> => {
      const response = await api.post<ApiResponse<Team>>(`/teams/join/${inviteCode}`);
      return response.data.data;
    },
    onSuccess: (joinedTeam) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.setQueryData(['team', joinedTeam._id], joinedTeam);
    },
  });
};

// Remove member from team
export const useRemoveMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ teamId, userId }: { teamId: string; userId: string }): Promise<void> => {
      await api.delete(`/teams/${teamId}/members/${userId}`);
    },
    onSuccess: (_, { teamId }) => {
      queryClient.invalidateQueries({ queryKey: ['team', teamId] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
};
