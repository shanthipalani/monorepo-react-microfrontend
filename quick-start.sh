#!/bin/bash

# Quick Start Script for Remote Context Demo
# This script installs dependencies and provides instructions to run the demo

echo "🚀 Remote Context Demo - Quick Start"
echo "===================================="
echo ""

# Check if we're in the right directory
if [ ! -d "remote-context" ] || [ ! -d "container" ] || [ ! -d "pricing" ] || [ ! -d "testimonials" ]; then
    echo "❌ Error: Please run this script from the monorepo root directory"
    exit 1
fi

echo "📦 Installing dependencies..."
echo ""

# Install remote-context
echo "1/4 Installing remote-context..."
cd remote-context && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install remote-context dependencies"
    exit 1
fi
cd ..

# Install container
echo "2/4 Installing container..."
cd container && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install container dependencies"
    exit 1
fi
cd ..

# Install pricing
echo "3/4 Installing pricing..."
cd pricing && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install pricing dependencies"
    exit 1
fi
cd ..

# Install testimonials
echo "4/4 Installing testimonials..."
cd testimonials && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install testimonials dependencies"
    exit 1
fi
cd ..

echo ""
echo "✅ All dependencies installed successfully!"
echo ""
echo "🎮 To run the demo, open 4 terminal windows and run:"
echo ""
echo "Terminal 1: cd remote-context && npm start"
echo "Terminal 2: cd pricing && npm start"
echo "Terminal 3: cd testimonials && npm start"
echo "Terminal 4: cd container && npm start"
echo ""
echo "Then open http://localhost:8080 in your browser"
echo ""
echo "📚 For more information, see README.md"
