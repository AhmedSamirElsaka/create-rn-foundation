import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { ErrorBoundary } from '../src/shared/components/ErrorBoundary';
import { i18n } from '../src/shared/i18n';
import { ThemeProvider } from '../src/theme/ThemeProvider';

function Boom(): React.ReactElement {
  throw new Error('render failed');
}

describe('ErrorBoundary', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en');
  });
  it('renders a localized retry state instead of crashing the tree', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <ThemeProvider>
          <ErrorBoundary>
            <Boom />
          </ErrorBoundary>
        </ThemeProvider>,
      );
    });

    expect(JSON.stringify(renderer?.toJSON())).toContain('Try again');

    spy.mockRestore();
  });

  it('renders children when they do not throw', () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <ThemeProvider>
          <ErrorBoundary>
            <Text>ok</Text>
          </ErrorBoundary>
        </ThemeProvider>,
      );
    });

    expect(JSON.stringify(renderer?.toJSON())).toContain('ok');
  });
});
