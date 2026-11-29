import { memo, ReactNode } from 'react';
import Button, { ButtonProps } from '../Button/button';
import styled from 'styled-components';
import { BaseUIProps } from 'src/types/base.types';

export type Action = {
    label?: string;
    icon?: ReactNode;
} & Partial<ButtonProps>;

export const StyledAction = styled(Button)``;
export interface ActionsProps extends BaseUIProps {
    actions: Action[];
}

const Actions = memo(({ actions, ...restProps }: ActionsProps) => {
    return actions.map(({ label, icon, ...actionProps }) => {
        return (
            <StyledAction {...restProps} {...actionProps} key={label}>
                {icon && (
                    <div style={{ marginInlineEnd: '0.5rem' }}>{icon}</div>
                )}
                {label}
            </StyledAction>
        );
    });
});

export default Actions;
