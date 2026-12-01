import apiClient from './api';

/**
 * projectService.js — Project management API calls
 */

export const getProjects = () => apiClient.get('/projects');

export const getProject = (id, params = {}) => apiClient.get(`/projects/${id}`, { params });

export const createProject = (data) => apiClient.post('/projects', data);

export const updateProject = (id, data) => apiClient.patch(`/projects/${id}`, data);

export const deleteProject = (id) => apiClient.delete(`/projects/${id}`);

export const lockProject = (id) => apiClient.post(`/projects/${id}/lock`);

export const unlockProject = (id) => apiClient.post(`/projects/${id}/unlock`);

export const regenerateCodes = (id) => apiClient.post(`/projects/${id}/regenerate-codes`);

export const joinProject = (code) => apiClient.post('/projects/join', { code });

export const getMembers = (id) => apiClient.get(`/projects/${id}/members`);

export const getMembersLastSeen = (id) => apiClient.get(`/projects/${id}/members/last-seen`);

export const blockMember = (projectId, userId) => 
    apiClient.patch(`/projects/${projectId}/members/${userId}/block`);

export const unblockMember = (projectId, userId) => 
    apiClient.patch(`/projects/${projectId}/members/${userId}/unblock`);

export const markProjectSeen = (id) => apiClient.post(`/projects/${id}/seen`);
