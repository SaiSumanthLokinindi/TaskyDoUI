import {
    ChangeEvent,
    useState,
    useEffect,
    Ref,
    forwardRef,
    InputHTMLAttributes,
    ReactNode,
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
    HTMLInputElement,
    InputHTMLAttributes<HTMLInputElement>
> {
    info?: string | string[];
    label?: string;
    status?: 'error' | 'info' | 'warning';
    actions?: Action[];
    initialAdornment?: ReactNode;
    endAdornment?: ReactNode;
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
            value: propValue,
            actions,
            initialAdornment,
            endAdornment,
            ...restProps
        },
        ref,
    ) => {
        const theme = useTheme();
        const [value, setValue] = useState(propValue ?? defaultValue);
        const [id] = useState(
            () => `input-${Math.random().toString(36).substr(2, 9)}`,
        );

        useEffect(() => {
            if (propValue !== undefined) {
                setValue(propValue);
            }
        }, [propValue]);

        useEffect(() => {
            if (propValue === undefined && defaultValue !== undefined) {
                setValue(defaultValue);
            }
        }, [defaultValue, propValue]);

        const handleChange = (
            e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => {
            if (propValue === undefined) {
                setValue(e.currentTarget.value);
            }
            onChange?.(e as ChangeEvent<HTMLInputElement>);
        };

        const isTextarea = type === 'textarea';

        return (
            <StyledInputWrapper>
                {label && <StyledLabel htmlFor={id}>{label}</StyledLabel>}
                {isTextarea ? (
                    <Flex direction="column" gap={theme.spacing}>
                        <StyledTextarea
                            {...(restProps as any)}
                            id={id}
                            $status={status}
                            ref={ref as Ref<HTMLTextAreaElement>}
                            value={value}
                            onChange={handleChange}
                        />
                        {actions?.length && (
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
                                {...restProps}
                                id={id}
                                $status={status}
                                ref={ref as Ref<HTMLInputElement>}
                                $hasStartAdornment={!!initialAdornment}
                                $hasEndAdornment={!!endAdornment}
                                value={value}
                                type={type}
                                onChange={handleChange}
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
                        {actions?.length && <Actions actions={actions} />}
                    </Flex>
                )}
                <StyledInfo>
                    {info &&
                        (Array.isArray(info) ? (
                            info.map((message, index) => (
                                <span key={index}>{message}</span>
                            ))
                        ) : (
                            <span>{info}</span>
                        ))}
                </StyledInfo>
            </StyledInputWrapper>
        );
    },
);

export default Input;
