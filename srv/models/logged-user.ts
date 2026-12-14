interface LoggedUserProps {
  id: string;
  roles: string[];
  attr: Record<string, any>;
}

export class LoggedUserModel {
  constructor(private props: LoggedUserProps) {}

  public static create(props: Omit<LoggedUserProps, "id">): LoggedUserModel {
    return new LoggedUserModel({ ...props, id: crypto.randomUUID() });
  }

  get id(): string {
    return this.props.id;
  }

  set id(id: string) {
    this.props.id = id;
  }

  get roles(): string[] {
    return this.props.roles;
  }

  set roles(roles: string[]) {
    this.props.roles = roles;
  }

  get attr(): Record<string, any> {
    return this.props.attr;
  }

  set attr(attr: Record<string, any>) {
    this.props.attr = attr;
  }

  public toObject(): LoggedUserProps {
    return { ...this.props };
  }

  public toString(): string {
    return JSON.stringify(this.props);
  }
}
