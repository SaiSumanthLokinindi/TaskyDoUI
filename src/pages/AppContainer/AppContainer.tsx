import { memo, useRef, useEffect } from 'react';
import { IoAdd } from 'react-icons/io5';
import UserInfo from 'src/components/UserInfo/UserInfo';
import Navigation, {
    StyledNavigation,
} from 'src/components/Navigation/Navigation';
import Flex from 'src/components/Flex/flex';
import { Outlet, useNavigate } from 'react-router-dom';
import styled, { css } from 'styled-components';
import Button, { StyledButton } from 'src/components/Button/button';
import useBreakpoint from 'src/hooks/useBreakpoint';
import { useSelector } from 'react-redux';
import { RootState } from 'src/store';
import { useModal } from 'src/components/Modal/ModalContext';
import EditTask from '../EditTask/EditTask';
import { useFetchTasksOnLoad } from 'src/store/hooks/useFetchTasksOnLoad';
import {
    fetchMyDay,
    fetchOverdueTasks,
    fetchRecentlyCompletedTasks,
    fetchUpcomingTasks,
} from 'src/store/Task/TaskSlice';
import { BiTask } from 'react-icons/bi';

const StyledFlex = styled(Flex)(({ theme: { spacing, breakpoints } }) => {
    return css`
        padding: calc(4 * ${spacing});
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        min-height: 0;

        @media (max-width: calc(${breakpoints.md} - 1px)) {
            padding: calc(2.5 * ${spacing});
            padding-block-start: calc(4 * ${spacing});

            ${StyledNavigation} {
                position: fixed;
                inset-block-end: calc(
                    var(--mobile-nav-bottom-offset) +
                        env(safe-area-inset-bottom, 0px)
                );

                inset-inline-start: 50%;
                transform: translateX(-50%);
                z-index: 10;
                box-shadow: 0px 0px 2px 2px rgba(0, 0, 0, 0.25);
            }
        }
    `;
});

const StyledNavigationWrapper = styled(Flex)(({
    theme: { spacing, breakpoints },
}) => {
    return css`
        ${StyledButton} {
            padding: ${spacing} calc(2 * ${spacing});
            border-radius: 50px;
            min-width: unset;
            display: flex;
            align-items: center;
            column-gap: ${spacing};
            color: ${({ theme }) => theme.text.primary};
        }

        & > ${StyledButton} > svg {
            height: 1.5em;
            width: 1.5em;
            flex-shrink: 0;
        }

        & > ${StyledButton}:last-child {
            div {
                align-items: center;
                justify-content: center;
                column-gap: calc(0.5 * ${spacing});
            }
            svg {
                height: 2em;
                width: 2em;
            }
        }

        @media (max-width: calc(${breakpoints.md} - 1px)) {
            ${StyledButton} {
                padding: ${spacing};
                width: 40px;
                height: 40px;
                border-radius: 100%;
                justify-content: center;
            }
        }
    `;
});

export const MOBILE_ONLY_ROUTES = new Set([
    '/myday',
    '/upcoming',
    '/overdue',
    '/recents',
]);

const AppContainer = memo(() => {
    useFetchTasksOnLoad(fetchMyDay);
    useFetchTasksOnLoad(fetchOverdueTasks);
    useFetchTasksOnLoad(fetchUpcomingTasks);
    useFetchTasksOnLoad(fetchRecentlyCompletedTasks);

    const navigate = useNavigate();

    const isMediumScreenOrAbove = useBreakpoint('md');
    const prevBreakpoint = useRef(isMediumScreenOrAbove);

    useEffect(() => {
        const breakpointChanged =
            prevBreakpoint.current !== isMediumScreenOrAbove;

        prevBreakpoint.current = isMediumScreenOrAbove;

        if (!breakpointChanged) return;

        if (
            isMediumScreenOrAbove &&
            MOBILE_ONLY_ROUTES.has(location.pathname)
        ) {
            navigate('/', { replace: true });
        }
    }, [isMediumScreenOrAbove, navigate]);

    const {
        name,
        loading: userLoading,
        email,
    } = useSelector((state: RootState) => ({
        name: state.user.profile.name,
        loading: state.user.loading,
        email: state.user.profile.email,
    }));

    const { openModal, closeModal } = useModal();

    const openAddTaskModal = () => {
        openModal({
            title: {
                label: 'New Task',
                icon: <BiTask />,
            },
            body: <EditTask />,
            actions: [
                {
                    label: 'Cancel',
                    onClick: () => closeModal(),
                    variant: 'basic',
                },
            ],
        });
    };

    return (
        <StyledFlex direction="column">
            <Flex alignItems="center" justifyContent="space-between">
                <UserInfo
                    primary={name}
                    secondary={new Date()
                        .toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                        })
                        .replace(',', '')
                        .replace(/^(\w+)\s(\d+)\s(\d+)$/, '$2 $1 $3')}
                    email={email}
                    loading={userLoading}
                />
                <StyledNavigationWrapper columnGap="0.5rem" alignItems="center">
                    {!isMediumScreenOrAbove && <Navigation />}
                    <Button onClick={openAddTaskModal}>
                        <IoAdd />{' '}
                        {isMediumScreenOrAbove && <span> Add Task</span>}
                    </Button>
                </StyledNavigationWrapper>
            </Flex>
            <Flex style={{ flex: 1, minHeight: 0 }}>
                <Outlet />
            </Flex>
        </StyledFlex>
    );
});

export default AppContainer;
