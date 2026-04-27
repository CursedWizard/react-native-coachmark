import { BackHandler, Platform, Text, View } from 'react-native';

import { act, render, waitFor } from '@testing-library/react-native';

import {
  CoachmarkProvider,
  useCoachmarkContext,
} from '../core/CoachmarkContext';
import { memoryStorage } from '../core/storage';

describe('CoachmarkProvider', () => {
  it('should render children', () => {
    const { getByText } = render(
      <CoachmarkProvider>
        <Text>Test Child</Text>
      </CoachmarkProvider>
    );

    expect(getByText('Test Child')).toBeTruthy();
  });

  it('should provide context to children', () => {
    const TestComponent = () => {
      const context = useCoachmarkContext();
      return <Text>{context ? 'Context Available' : 'No Context'}</Text>;
    };

    const { getByText } = render(
      <CoachmarkProvider>
        <TestComponent />
      </CoachmarkProvider>
    );

    expect(getByText('Context Available')).toBeTruthy();
  });

  it('should throw error when useCoachmarkContext is used outside provider', () => {
    const TestComponent = () => {
      useCoachmarkContext();
      return null;
    };

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    try {
      render(<TestComponent />);
      fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
    }

    consoleSpy.mockRestore();
  });

  it('should initialize with no active tour', () => {
    const TestComponent = () => {
      const { state } = useCoachmarkContext();
      return <Text>{state.isActive ? 'Has Tour' : 'No Tour'}</Text>;
    };

    const { getByText } = render(
      <CoachmarkProvider>
        <TestComponent />
      </CoachmarkProvider>
    );

    expect(getByText('No Tour')).toBeTruthy();
  });

  it('should accept custom theme', () => {
    const customTheme = {
      backdropColor: '#FF0000',
      backdropOpacity: 0.8,
    };

    const TestComponent = () => {
      useCoachmarkContext();
      return <Text>Mounted</Text>;
    };

    const { getByText } = render(
      <CoachmarkProvider theme={customTheme}>
        <TestComponent />
      </CoachmarkProvider>
    );

    expect(getByText('Mounted')).toBeTruthy();
  });

  it('should accept custom storage adapter', async () => {
    const mockStorage = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
    };

    const TestComponent = () => {
      const context = useCoachmarkContext();
      return <Text>{context ? 'Mounted' : 'Not Mounted'}</Text>;
    };

    const { getByText } = render(
      <CoachmarkProvider storage={mockStorage}>
        <TestComponent />
      </CoachmarkProvider>
    );

    await waitFor(() => {
      expect(getByText('Mounted')).toBeTruthy();
    });
  });

  describe('Android hardware back', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('registers back handler only with an active tour and completes tour on press', async () => {
      jest.replaceProperty(Platform, 'OS', 'android');

      let backPressHandler: (() => boolean | undefined) | null = null;
      const removeSubscription = jest.fn();
      jest
        .spyOn(BackHandler, 'addEventListener')
        .mockImplementation((_event, handler) => {
          backPressHandler = handler;
          return { remove: removeSubscription };
        });

      const Inner = () => {
        const { state, start } = useCoachmarkContext();
        return (
          <View>
            <Text testID="active">{state.isActive ? 'yes' : 'no'}</Text>
            <Text
              testID="start"
              onPress={() =>
                start({
                  key: 'back-test',
                  steps: [{ id: 's1', title: 'One' }],
                }).catch(() => {})
              }
            >
              Start
            </Text>
          </View>
        );
      };

      const { getByTestId } = render(
        <CoachmarkProvider storage={memoryStorage()}>
          <Inner />
        </CoachmarkProvider>
      );

      expect(BackHandler.addEventListener).not.toHaveBeenCalled();

      await act(async () => {
        getByTestId('start').props.onPress();
      });

      await waitFor(() => {
        expect(getByTestId('active').children[0]).toBe('yes');
      });

      expect(BackHandler.addEventListener).toHaveBeenCalledTimes(1);

      await act(async () => {
        expect(backPressHandler?.()).toBe(true);
      });

      await waitFor(() => {
        expect(getByTestId('active').children[0]).toBe('no');
      });

      expect(removeSubscription).toHaveBeenCalled();
    });

    it('does not register hardware back listener on iOS', async () => {
      jest.replaceProperty(Platform, 'OS', 'ios');
      jest.spyOn(BackHandler, 'addEventListener');

      const Inner = () => {
        const { state, start } = useCoachmarkContext();
        return (
          <View>
            <Text testID="active">{state.isActive ? 'yes' : 'no'}</Text>
            <Text
              testID="start"
              onPress={() =>
                start({
                  key: 'ios-back',
                  steps: [{ id: 's1', title: 'One' }],
                }).catch(() => {})
              }
            >
              Start
            </Text>
          </View>
        );
      };

      const { getByTestId } = render(
        <CoachmarkProvider storage={memoryStorage()}>
          <Inner />
        </CoachmarkProvider>
      );

      await act(async () => {
        getByTestId('start').props.onPress();
      });

      await waitFor(() => {
        expect(getByTestId('active').children[0]).toBe('yes');
      });

      expect(BackHandler.addEventListener).not.toHaveBeenCalled();
    });
  });
});
