import styled, {css} from 'styled-components';
import { StyledAction } from '../Actions/Actions';
import { InputProps } from './input';
import Flex from '../Flex/flex';

export const StyledInputWrapper = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;

    ${StyledAction} {
        font-size: 0.725rem;
    }
`;

export const sharedLabelStyles = css`
    font-size: ${({ theme }) => theme.components.text.size.xxs};
    font-weight: 700;
    color: rgba(255, 255, 255, 0.5);
    margin-block-end: ${({ theme }) => theme.spacing};
    text-align: left;
    width: max-content;
`;

export const StyledLabel = styled.label`
    ${sharedLabelStyles}
`;

// Shared styles for input, textarea, and select
export const sharedInputStyles = css<{ $status?: InputProps['status']; $hasStartAdornment?: boolean; $hasEndAdornment?: boolean }>`
    ${({ $status, $hasStartAdornment, $hasEndAdornment, theme }) => css`
        background-color: rgba(42, 42, 42, 0.7);
        color: ${theme.text.primary};
        appearance: none;
        outline: none;
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 8px;
        padding: ${theme.spacing} calc(2 * ${theme.spacing});
        padding-inline-start: calc(
            ${theme.spacing} * 2
            ${$hasStartAdornment ?  `+ calc(2.5 * ${theme.spacing})`: ''}
        );

        padding-inline-end: calc(
            ${theme.spacing} * 2
            ${$hasEndAdornment ? `+ calc(3.25 * ${theme.spacing})` : ''}
        );
        width: 100%;
        font-size: 0.825rem;
        font-family: inherit;
        box-sizing: border-box;
        transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);

        &::placeholder {
            color: ${theme.components.input.placeholderColor};
            font-size: 0.825rem;
        }

        &:hover {
            background-color: rgba(50, 50, 50, 0.8);
            border-color: rgba(255, 255, 255, 0.1);
        }

        &:focus {
            outline: none;
            border-color: ${theme.baseColors.tertiary};
            box-shadow:
                inset 0 2px 4px rgba(0, 0, 0, 0.3),
                0 0 0 1px ${theme.baseColors.tertiary},
                0 0 12px 2px rgba(30, 169, 65, 0.3);
        }

        &:disabled {
            color: ${theme.text.disabled};
            background-color: ${theme.components.input.disabledBackgroundColor};

            &::placeholder {
                color: ${theme.text.disabled};
            }
        }

        ${
            $status === 'error' &&
            css`
                &:not(:focus) {
                    border: 1px solid ${theme.baseColors.danger};
                }
            `
        }
    `}
`;

export const StyledInput = styled.input<{
    $status?: InputProps['status']; $hasStartAdornment?: boolean; $hasEndAdornment?: boolean
}>`
    ${sharedInputStyles}
    height: 48px; /* Standardize height */
`;

export const StyledInputContainer = styled.div`
    position: relative;
    width: 100%;
`

export const StyledInputAdornment = styled(Flex)<{$position: 'start' | 'end'}>(({theme, $position})=>{
    return css`
        position: absolute;
        top: 50%;
        transform: translateY(-50%);

        ${$position === 'start' ? css`inset-inline-start: calc(1.5 * ${theme.spacing})` : css`inset-inline-end: calc(1.5 * ${theme.spacing})`};
        z-index: 1;
    `;
})

export const StyledTextarea = styled.textarea<{
    $status?: InputProps['status'];
}>`
    ${sharedInputStyles}
    display: block;
    height: auto;
    min-height: 50px;
    max-height: 400px;
    resize: vertical;
    line-height: 1.6;
    border: 1px solid rgba(255, 255, 255, 0.05); /* Match boarder */
    margin: 0; /* Reset margins to help clipping */
`;

export const StyledInfo = styled.div(
    ({
        theme: {
            spacing,
            text: { helperText },
        },
    }) => {
        return css`
            font-size: ${helperText.size.md};
            color: ${helperText.color};
            overflow-wrap: anywhere;

            span:first-of-type {
                display: inline-block;
                margin-block-start: calc(0.25 * ${spacing});
            }
        `;
    },
);