import { memo, FC, ReactNode, useState } from 'react';
import Text, { StyledText } from '../Text/Text';
import Flex, { StyledFlex } from '../Flex/flex';
import styled, { css, useTheme } from 'styled-components';
import { StyledImage } from '../Image/Image';
import Card from '../Card/card';
import { useModal } from '../Modal/ModalContext';
import { clearUserProfile, type UserInfo } from 'src/store/User/UserSlice';
import axios from 'src/axios-instance/axios-instance';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    FaCalendarAlt,
    FaHistory,
    FaRegUser,
    FaUserCircle,
} from 'react-icons/fa';
import Input from '../Input/input';
import { HiOutlineMail } from 'react-icons/hi';
import { CiMail } from 'react-icons/ci';
import { MdOutlineEmail } from 'react-icons/md';
import { RiLockPasswordLine } from 'react-icons/ri';
import { IoEyeOutline } from 'react-icons/io5';
import Button from '../Button/button';
import useBreakpoint from 'src/hooks/useBreakpoint';

export interface UserInfoProps {
    /** User image prop */
    visual?: ReactNode;
    /** Primary information about the user */
    primary: string;
    /** Secondary text shown below the user name
     * useful to showing any dynamic useful information like tasks due or the date etc
     */
    secondary?: string;
    /** Email of user */
    email: string;
    /**
     * @default false
     * user to indicate loading state of user data
     */
    loading?: boolean;
}

const StyledUserInfo = styled(Card)(({ theme }) => {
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

const StyledInitials = styled(Flex)(({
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

const StyledUserDetails = styled(Flex)(({ theme }) => {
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

const StyledEditableUserDetails = styled(Flex)(({ theme }) => {
    return css`
        & > div > div > ${StyledText} {
            font-weight: 700;
        }
    `;
});

const StyledChangePasswordContainer = styled(Flex)(({ theme }) => {
    return css`
        background-color: ${theme.palette.gray800};
        border-radius: 1rem;
        padding: calc(2 * ${theme.spacing});
    `;
});

const StyledUserMeta = styled(Text)(({ theme }) => {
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

const Initials = ({ name }: { name: string }) => {
    return (
        <StyledInitials alignItems="center" justifyContent="center">
            <span>
                {name
                    .split(' ')
                    .map((word) => word.charAt(0))
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
            </span>
        </StyledInitials>
    );
};

const UserProfile = memo(({ name, email }: UserInfo) => {
    const theme = useTheme();
    const isMobile = !useBreakpoint('md');
    return (
        <Flex direction="column" rowGap={`calc(3 * ${theme.spacing})`} grow={1}>
            <StyledUserDetails
                gap={`calc(1.5 * ${theme.spacing})`}
                direction={isMobile ? 'column' : 'row'}
                alignItems={isMobile ? 'center' : 'stretch'}
            >
                <Initials name={name} />
                <Flex justifyContent="space-between" grow={1}>
                    <Flex
                        direction="column"
                        justifyContent="center"
                        alignItems={isMobile ? 'center' : 'stretch'}
                    >
                        <Text size="md">{name}</Text>
                        <Text variant="helper">{email}</Text>
                    </Flex>
                    {!isMobile && (
                        <StyledUserMeta variant="helper">
                            <FaCalendarAlt
                                style={{ color: theme.baseColors.tertiary }}
                            />
                            Member since Nov 2024
                        </StyledUserMeta>
                    )}
                </Flex>
            </StyledUserDetails>
            <StyledEditableUserDetails
                gap={`calc(2 * ${theme.spacing})`}
                flexWrap={isMobile ? 'wrap' : 'nowrap'}
            >
                <Input
                    defaultValue={name}
                    label="FULL NAME"
                    initialAdornment={
                        <Flex style={{ opacity: 0.5 }} alignItems="center">
                            <FaRegUser />
                        </Flex>
                    }
                />
                <Input
                    type="email"
                    defaultValue={email}
                    label="EMAIL ADDRESS"
                    initialAdornment={
                        <Flex
                            style={{
                                opacity: 0.5,
                                fontSize: '1.125rem',
                                marginBlockStart: '0.125rem',
                            }}
                            alignItems="center"
                        >
                            <MdOutlineEmail />
                        </Flex>
                    }
                />
            </StyledEditableUserDetails>
            <StyledChangePasswordContainer
                direction="column"
                rowGap={`calc(2 * ${theme.spacing})`}
            >
                <Flex alignItems="center" justifyContent="space-between">
                    <Flex alignItems="center" columnGap={theme.spacing}>
                        <RiLockPasswordLine
                            style={{ color: theme.baseColors.tertiary }}
                        />
                        <Text size="md">Change Password</Text>
                    </Flex>
                    <StyledUserMeta variant="helper">
                        <FaHistory
                            style={{ color: theme.baseColors.tertiary }}
                        />
                        Last changed 3 months ago
                    </StyledUserMeta>
                </Flex>
                <Flex>
                    <Input
                        label="CURRENT PASSWORD"
                        type="password"
                        placeholder="*************"
                        endAdornment={
                            <Button
                                variant="simple"
                                style={{ padding: theme.spacing }}
                            >
                                <IoEyeOutline />
                            </Button>
                        }
                    />
                </Flex>
                <Flex
                    gap={`calc(2 * ${theme.spacing})`}
                    flexWrap={isMobile ? 'wrap' : 'nowrap'}
                >
                    <Input
                        type="password"
                        label="NEW PASSWORD"
                        placeholder="Minimun 8 characters"
                        endAdornment={
                            <Button
                                variant="simple"
                                style={{ padding: theme.spacing }}
                            >
                                <IoEyeOutline />
                            </Button>
                        }
                        style={{ flexGrow: 1 }}
                    />
                    <Input
                        type="password"
                        label="CONFIRM NEW PASSWORD"
                        placeholder="Repeat new password"
                        endAdornment={
                            <Button
                                variant="simple"
                                style={{ padding: theme.spacing }}
                            >
                                <IoEyeOutline />
                            </Button>
                        }
                        style={{ flexGrow: 1 }}
                    />
                </Flex>
                <Text variant="helper">
                    Requires 8+ characters, atleast one lowercase, one
                    uppercase, one number and one special character
                </Text>
            </StyledChangePasswordContainer>
        </Flex>
    );
});

const UserInfo: FC<UserInfoProps> = memo(
    ({ visual, primary, secondary, email, loading = false }: UserInfoProps) => {
        const theme = useTheme();
        const { openModal, closeModal } = useModal();
        const dispatch = useDispatch();
        const navigate = useNavigate();
        const [logoutProgress, setLogoutProgress] = useState(false);

        const handleClick = () => {
            openModal({
                title: {
                    label: 'User Profile',
                    icon: <FaUserCircle />,
                },
                body: <UserProfile name={primary} email={email} />,
                actions: [
                    {
                        label: 'Logout',
                        onClick: () => {
                            setLogoutProgress(true);
                            axios
                                .post('user/logout')
                                .then((response) => {
                                    if (response.status === 200) {
                                        closeModal();
                                        dispatch(clearUserProfile());
                                        localStorage.removeItem('accessToken');
                                        navigate('/login', { replace: true });
                                    }
                                })
                                .catch((err) => {
                                    console.error('failed to logout user', err);
                                })
                                .finally(() => {
                                    setLogoutProgress(false);
                                });
                        },
                        variant: 'primary',
                        progress: logoutProgress,
                    },
                ],
            });
        };

        return (
            <StyledUserInfo role="button" onClick={handleClick}>
                {visual || <Initials name={primary} />}
                <Flex
                    direction="column"
                    rowGap={`calc(0.75 * ${theme.spacing})`}
                    justifyContent="center"
                >
                    {loading ? (
                        <span>Loading...</span>
                    ) : (
                        <Text size="rg">{primary}</Text>
                    )}
                    <Text variant="helper" size="xxs">
                        {secondary}
                    </Text>
                </Flex>
            </StyledUserInfo>
        );
    },
);

export default UserInfo;
