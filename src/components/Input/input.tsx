import {
    ChangeEvent,
    Ref,
    forwardRef,
    InputHTMLAttributes,
    ReactNode,
    TextareaHTMLAttributes,
    useId,
} from 'react';
import { useTheme } from 'styled-components';
import Actions, { Action } from '../Actions/Actions';
import Flex from '../Flex/flex';
import { BaseUIProps } from 'src/types/base.types';
import {
    StyledInputWrapper,
    StyledLabel,
    StyledTextarea,
    StyledInput,
    StyledInfo,
    StyledInputContainer,
    StyledInputAdornment,
} from './input.styles';

// Union type for both input and textarea elements
type InputElement = HTMLInputElement | HTMLTextAreaElement;

export interface InputProps extends BaseUIProps<
    InputElement,
    Omit<
        InputHTMLAttributes<HTMLInputElement>,
        'onChange' | 'value' | 'defaultValue'
    > &
        Pick<
            TextareaHTMLAttributes<HTMLTextAreaElement>,
            'rows' | 'cols' | 'wrap'
        >
> {
    info?: string | string[];
    label?: string;
    status?: 'error' | 'info' | 'warning';
    actions?: Action[];
    initialAdornment?: ReactNode;
    endAdornment?: ReactNode;
    value?: string | number | readonly string[];
    defaultValue?: string | number | readonly string[];
    onChange?: (e: ChangeEvent<InputElement>) => void;
}

const Input = forwardRef<InputElement, InputProps>(
    (
        {
            type = 'text',
            defaultValue = '',
            onChange,
            info,
            status,
            label,
            value,
            actions,
            initialAdornment,
            endAdornment,
            id: propId,
            ...restProps
        },
        ref,
    ) => {
        const theme = useTheme();
        const generatedId = useId();
        const isControlled = value !== undefined;
        const valueProps = isControlled ? { value } : { defaultValue };
        const id = propId ?? generatedId;
        const infoId = `${id}-info`;
        const isTextarea = type === 'textarea';
        const infoMessages = (
            Array.isArray(info) ? info : info ? [info] : []
        ).filter(Boolean);
        const hasInfo = infoMessages.length > 0;

        const a11yProps = {
            id,
            $status: status,
            'aria-invalid': status === 'error' || undefined,
            'aria-describedby': hasInfo ? infoId : undefined,
        };

        return (
            <StyledInputWrapper>
                {label && <StyledLabel htmlFor={id}>{label}</StyledLabel>}
                {isTextarea ? (
                    <Flex direction="column" gap={theme.spacing}>
                        <StyledTextarea
                            {...(restProps as TextareaHTMLAttributes<HTMLTextAreaElement>)}
                            {...a11yProps}
                            ref={ref as Ref<HTMLTextAreaElement>}
                            {...valueProps}
                            onChange={onChange}
                        />
                        {actions && actions.length > 0 && (
                            <Actions
                                actions={actions}
                                style={{ alignSelf: 'flex-end' }}
                            />
                        )}
                    </Flex>
                ) : (
                    <Flex alignItems="center" gap={theme.spacing}>
                        <StyledInputContainer>
                            {initialAdornment && (
                                <StyledInputAdornment
                                    alignItems="center"
                                    justifyContent="center"
                                    $position="start"
                                >
                                    {initialAdornment}
                                </StyledInputAdornment>
                            )}
                            <StyledInput
                                {...(restProps as InputHTMLAttributes<HTMLInputElement>)}
                                {...a11yProps}
                                ref={ref as Ref<HTMLInputElement>}
                                $hasStartAdornment={!!initialAdornment}
                                $hasEndAdornment={!!endAdornment}
                                {...valueProps}
                                type={type}
                                onChange={onChange}
                            />
                            {endAdornment && (
                                <StyledInputAdornment
                                    alignItems="center"
                                    justifyContent="center"
                                    $position="end"
                                >
                                    {endAdornment}
                                </StyledInputAdornment>
                            )}
                        </StyledInputContainer>
                        {actions && actions.length > 0 && (
                            <Actions actions={actions} />
                        )}
                    </Flex>
                )}
                {hasInfo && (
                    <StyledInfo
                        id={infoId}
                        role={status === 'error' ? 'alert' : undefined}
                    >
                        {infoMessages.map((message, index) => {
                            return <span key={index}>{message}</span>;
                        })}
                    </StyledInfo>
                )}
            </StyledInputWrapper>
        );
    },
);

export default Input;
