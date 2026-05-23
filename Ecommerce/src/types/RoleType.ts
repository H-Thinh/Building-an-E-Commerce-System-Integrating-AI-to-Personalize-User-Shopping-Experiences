interface RoleBase {
  name: string;
  description: string;
}

export interface CreateRole extends RoleBase {
  permissions: number[];
}

export interface UpdateRole extends Partial<RoleBase> {
  permissions?: number[];
}

export interface getRole extends RoleBase {
  id: number;
  roleCount: number;
}
