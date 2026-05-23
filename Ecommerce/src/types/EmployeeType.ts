interface EmployeeBase {
  name: string;
  email: string;
  phone: string;
  roleId: number;
}

export interface CreateEmployee extends EmployeeBase {}

export interface UpdateEmployee {
  name?: string;
  email?: string;
  phone?: string;
  roleId?: number;
}

export interface EmployeeType extends EmployeeBase {
  id: number;
  nameRole: string;
  avatar: string;
  isActive: boolean;
  createdAt: string;
}
