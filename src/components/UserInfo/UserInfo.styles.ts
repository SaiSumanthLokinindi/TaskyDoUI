import styled, { css } from 'styled-components';
import Button from '../Button/button';
import Card from '../Card/card';
import Flex from '../Flex/flex';
import { StyledImage } from '../Image/Image';
import Text, { StyledText } from '../Text/Text';

export const StyledUserInfo = styled(Card)(({ theme }) => {
    return css`
        display: flex;
        column-gap: calc(1.5 * ${theme.spacing});
        width: max-content;
        align-items: center;
        padding: calc(1 * ${theme.spacing});
        border: 1.5px solid ${theme.baseColors.secondary};
        transition: border-color 0.2s ease;

        ${StyledImage} {
            max-height: 40px;
            max-width: 40px;
            border-radius: 100%;
        }

        div > ${StyledText} {
            line-height: 1;
        }

        &:hover {
            border-color: ${theme.baseColors.tertiary};
            cursor: pointer;
        }
    `;
});

export const StyledInitials = styled(Flex)(({
    theme: {
        spacing,
        components: {
            text: { size },
        },
    },
}) => {
    return css`
        width: 40px;
        height: 40px;
        background-color: gray;
        box-sizing: border-box;
        border-radius: 100%;
        vertical-align: middle;
        padding: calc(0.5 * ${spacing});

        span {
            font-size: ${size.md};
            font-weight: 700;
            letter-spacing: 1px;
        }
    `;
});

export const StyledUserDetails = styled(Flex)(({ theme }) => {
    return css`
        background-color: ${theme.palette.gray800};
        border-radius: 1rem;
        padding: calc(2 * ${theme.spacing});

        & > ${StyledInitials} {
            height: 4rem;
            width: 4rem;

            span {
                font-size: ${theme.components.text.size.xl};
            }
        }

        &:last-child > div:last-child > div:last-child {
            align-self: center;
        }
    `;
});

export const StyledEditableUserDetails = styled(Flex)(() => {
    return css`
        & > div > div > ${StyledText} {
            font-weight: 700;
        }
    `;
});

export const StyledChangePasswordContainer = styled(Flex)(({ theme }) => {
    return css`
        background-color: ${theme.palette.gray800};
        border-radius: 1rem;
        padding: calc(2 * ${theme.spacing});
    `;
});

export const StyledUserMeta = styled(Text)(({ theme }) => {
    return css`
        padding: ${theme.spacing};
        background-color: ${theme.palette.gray700};
        border-radius: 0.325rem;
        display: flex;
        align-items: center;

        svg {
            margin-inline-end: ${theme.spacing};
        }
    `;
});

export const StyledLogoutButton = styled(Button)(({ theme }) => {
    return css`
        color: ${theme.text.secondary};
        width: max-content;
        align-self: flex-end;
        padding: calc(0.75 * ${theme.spacing}) calc(1.5 * ${theme.spacing});
        font-size: ${theme.components.text.size.xs};
        border-radius: 0.25rem;
        div {
            display: flex;
            align-items: center;
            gap: ${theme.spacing};
        }
    `;
});
