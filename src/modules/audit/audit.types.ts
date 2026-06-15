
export interface AuditContext {
  ipAddress?: string;
  userAgent?: string;
}
export interface AuditLog {
  workspaceId?:String;
  userId?:String;
  action: string;
  resourceType: string;
  resourceId?: String;
  resourceName?: String;
  success: Boolean;
  ipAddress?: String;
  userAgent?: String;
  metadata?: any;
  oldValues?: any;
  newValues?: any;
}